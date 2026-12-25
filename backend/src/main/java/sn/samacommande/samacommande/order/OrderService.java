package sn.samacommande.samacommande.order;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import sn.samacommande.samacommande.product.Product;
import sn.samacommande.samacommande.product.ProductRepository;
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

    public OrderService(OrderRepository orders, TripRepository trips,
                        ProductRepository products, UserRepository users) {
        this.orders = orders;
        this.trips = trips;
        this.products = products;
        this.users = users;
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

        Trip trip = trips.findById(request.tripId())
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Trajet introuvable."
            ));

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
            if (!product.isAvailable()) {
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

        Order order = new Order(
            trip, shop, student,
            request.deliveryPavilion().charAt(0),
            request.deliveryRoom(),
            deliveryFee, itemsTotal, total
        );

        for (Product product : selectedProducts) {
            order.addItem(new OrderItem(
                order, product, requestedItems.get(product.getId())
            ));
        }

        return OrderResponse.from(orders.save(order));
    }

    @Transactional(readOnly = true)
    public List<OrderResponse> getMine(Long studentId) {
        return orders.findByStudent_IdOrderByCreatedAtDesc(studentId)
            .stream().map(OrderResponse::from).toList();
    }
}
