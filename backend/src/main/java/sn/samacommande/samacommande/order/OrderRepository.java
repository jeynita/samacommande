package sn.samacommande.samacommande.order;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import jakarta.persistence.LockModeType;

public interface OrderRepository extends JpaRepository<Order, Long> {

    List<Order> findByStudent_IdOrderByCreatedAtDesc(Long studentId);

    List<Order> findByTrip_Courier_UserIdOrderByCreatedAtDesc(Long courierUserId);

    long countByTrip_IdAndStatusNot(Long tripId, OrderStatus status);

    // Verrou : empêche qu'une annulation et une confirmation se croisent
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select o from Order o where o.id = :id")
    Optional<Order> findForUpdate(@Param("id") Long id);
}