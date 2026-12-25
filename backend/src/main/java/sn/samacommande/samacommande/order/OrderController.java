package sn.samacommande.samacommande.order;

import java.util.List;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final OrderService service;

    public OrderController(OrderService service) {
        this.service = service;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public OrderResponse create(
        @AuthenticationPrincipal Jwt jwt,
        @Valid @RequestBody OrderRequest request
    ) {
        return service.create(Long.valueOf(jwt.getSubject()), request);
    }

    @GetMapping("/me")
    public List<OrderResponse> getMine(@AuthenticationPrincipal Jwt jwt) {
        return service.getMine(Long.valueOf(jwt.getSubject()));
    }

    @GetMapping("/courier")
    public List<OrderResponse> getCourierOrders(@AuthenticationPrincipal Jwt jwt) {
        return service.getCourierOrders(Long.valueOf(jwt.getSubject()));
    }

    @PostMapping("/{orderId}/confirm-payment")
    public OrderResponse confirmPayment(
        @AuthenticationPrincipal Jwt jwt,
        @PathVariable Long orderId
    ) {
        return service.confirmPayment(Long.valueOf(jwt.getSubject()), orderId);
    }
}
