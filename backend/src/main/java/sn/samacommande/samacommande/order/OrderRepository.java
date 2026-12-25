package sn.samacommande.samacommande.order;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface OrderRepository extends JpaRepository<Order, Long> {

    List<Order> findByStudent_IdOrderByCreatedAtDesc(Long studentId);

    List<Order> findByTrip_Courier_UserIdOrderByCreatedAtDesc(Long courierUserId);

    long countByTrip_IdAndStatusNot(Long tripId, OrderStatus status);
}
