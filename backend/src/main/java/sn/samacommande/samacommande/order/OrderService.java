package sn.samacommande.samacommande.order;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import sn.samacommande.samacommande.courier.CourierPaymentAccount;
import sn.samacommande.samacommande.courier.CourierPaymentAccountRepository;
import sn.samacommande.samacommande.courier.PaymentProvider;
import sn.samacommande.samacommande.product.Product;
import sn.samacommande.samacommande.product.ProductRepository;
import sn.samacommande.samacommande.push.PushService;
import sn.samacommande.samacommande.shop.Shop;
import sn.samacommande.samacommande.trip.Trip;
import sn.samacommande.samacommande.trip.TripRepository;
import sn.samacommande.samacommande.trip.TripStatus;
import sn.samacommande.samacommande.user.User;
import sn.samacommande.samacommande.user.UserRepository;

@Service
public class OrderService {

    private final OrderRepository orders;
    private final TripRepository trips;
    private final ProductRepository products;
    private final UserRepository users;
    private final CourierPaymentAccountRepository paymentAccounts;

    private final PushService push;

    public OrderService(
            PushService push,
            OrderRepository orders,
            TripRepository trips,
            ProductRepository products,
            UserRepository users,
            CourierPaymentAccountRepository paymentAccounts) {
        this.push = push;
        this.orders = orders;
        this.trips = trips;
        this.products = products;
        this.users = users;
        this.paymentAccounts = paymentAccounts;
    }

    @Transactional
    public OrderResponse create(Long studentId, OrderRequest request) {
        User student = users.findById(studentId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));

        if (student.isSuspended()) {
            throw new ResponseStatusException(
                HttpStatus.FORBIDDEN, "Ton compte est suspendu."
            );
        }

        Trip trip = trips.findForUpdate(request.tripId())
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Trajet introuvable."
            ));

        if (trip.getCourier().getUserId().equals(studentId)) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT, "Tu ne peux pas commander sur ton propre trajet."
            );
        }

        Instant now = Instant.now();

        if (trip.getStatus() != TripStatus.OPEN || !trip.getClosesAt().isAfter(now)) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT, "Ce trajet n'accepte plus de commandes."
            );
        }

        Shop shop = trip.getShops().stream()
            .filter(s -> s.getId().equals(request.shopId()))
            .findFirst()
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.BAD_REQUEST, "Cette boutique ne fait pas partie du trajet."
            ));

        if (trip.getMaxOrders() != null) {
            long currentOrders = orders.countByTrip_IdAndStatusNot(
                trip.getId(), OrderStatus.CANCELLED
            );
            if (currentOrders >= trip.getMaxOrders()) {
                throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Ce trajet a atteint sa capacité maximale."
                );
            }
        }

        Map<Long, Integer> requestedItems = new LinkedHashMap<>();
        for (OrderRequest.Item item : request.items()) {
            if (requestedItems.putIfAbsent(item.productId(), item.quantity()) != null) {
                throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Un produit ne peut apparaître qu'une fois."
                );
            }
        }

        List<Product> selectedProducts = products.findAllById(requestedItems.keySet());

        if (selectedProducts.size() != requestedItems.size()) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST, "Un ou plusieurs produits sont introuvables."
            );
        }

        int itemsTotal = 0;

        for (Product product : selectedProducts) {
            if (!product.isAvailable() || !shop.isActive()) {
                throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Le produit " + product.getName() + " n'est plus disponible."
                );
            }
            if (!product.getShop().getId().equals(shop.getId())) {
                throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Un produit ne correspond pas à cette boutique."
                );
            }

            try {
                int lineTotal = Math.multiplyExact(
                    product.getPrice(), requestedItems.get(product.getId())
                );
                itemsTotal = Math.addExact(itemsTotal, lineTotal);
            } catch (ArithmeticException ex) {
                throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Le montant de la commande est trop élevé."
                );
            }
        }

        int deliveryFee = trip.getCourier().getDefaultFee();
        int total;

        try {
            total = Math.addExact(itemsTotal, deliveryFee);
        } catch (ArithmeticException ex) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST, "Le montant de la commande est trop élevé."
            );
        }

        PaymentProvider provider = request.paymentProvider();

        if (provider == null) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST, "Choisis un moyen de paiement."
            );
        }

        CourierPaymentAccount account = paymentAccounts
            .findByUserIdAndPaymentProvider(trip.getCourier().getUserId(), provider)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Ce livreur n'a pas configuré ce moyen de paiement."
            ));

        Order order = new Order(
            trip, shop, student,
            request.deliveryPavilion().charAt(0),
            request.deliveryRoom(),
            deliveryFee, itemsTotal, total,
            provider, account.getPaymentNumber()
        );

        for (Product product : selectedProducts) {
            order.addItem(new OrderItem(
                order, product, requestedItems.get(product.getId())
            ));
        }

        Order saved = orders.save(order);
        push.notifyAfterCommit(trip.getCourier().getUserId(), "Nouvelle commande #" + saved.getId());
        return OrderResponse.from(saved);
    }

    @Transactional(readOnly = true)
    public List<OrderResponse> getMine(Long studentId) {
        return orders.findByStudent_IdOrderByCreatedAtDesc(studentId)
            .stream().map(OrderResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public List<OrderResponse> getCourierOrders(Long courierUserId) {
        return orders.findByTrip_Courier_UserIdOrderByCreatedAtDesc(courierUserId)
            .stream()
            .map(OrderResponse::from)
            .toList();
    }

    @Transactional
    public OrderResponse confirmPayment(Long courierUserId, Long orderId) {
        Order order = orders.findForUpdate(orderId)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Commande introuvable."
            ));

        if (!order.getTrip().getCourier().getUserId().equals(courierUserId)) {
            throw new ResponseStatusException(
                HttpStatus.FORBIDDEN, "Tu ne peux pas confirmer ce paiement."
            );
        }

        if (order.getStatus() != OrderStatus.PENDING_PAYMENT) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT, "Cette commande n'attend pas un paiement."
            );
        }

        order.confirmPayment();
        push.notifyAfterCommit(order.getStudent().getId(),
            "Paiement confirmé pour ta commande #" + order.getId());

        return OrderResponse.from(order);
    }

    @Transactional
    public OrderResponse cancel(Long studentId, Long orderId) {
        Order order = lock(orderId);
        if (!order.getStudent().getId().equals(studentId)
                && !order.getTrip().getCourier().getUserId().equals(studentId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Ce n'est pas ta commande.");
        }
        require(order, OrderStatus.PENDING_PAYMENT, "Cette commande ne peut plus être annulée.");
        order.cancel();
        return OrderResponse.from(order);
    }

    @Transactional
    public OrderResponse startDelivery(Long courierUserId, Long orderId) {
        Order order = lockForCourier(courierUserId, orderId);
        require(order, OrderStatus.PAID, "La commande doit d'abord être payée.");
        order.startDelivery();
        return OrderResponse.from(order);
    }

    @Transactional
    public OrderResponse markDelivered(Long courierUserId, Long orderId) {
        Order order = lockForCourier(courierUserId, orderId);
        if (order.getStatus() != OrderStatus.DELIVERING) {
            require(order, OrderStatus.PAID, "La commande doit d'abord etre payee.");
        }
        order.markDelivered();
        push.notifyAfterCommit(order.getStudent().getId(),
            "Ta commande #" + order.getId() + " est livrée");
        return OrderResponse.from(order);
    }

    private Order lock(Long orderId) {
        return orders.findForUpdate(orderId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Commande introuvable."));
    }

    private Order lockForCourier(Long courierUserId, Long orderId) {
        Order order = lock(orderId);
        if (!order.getTrip().getCourier().getUserId().equals(courierUserId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Cette livraison n'est pas la tienne.");
        }
        return order;
    }

    private void require(Order order, OrderStatus expected, String message) {
        if (order.getStatus() != expected) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, message);
        }
    }
}