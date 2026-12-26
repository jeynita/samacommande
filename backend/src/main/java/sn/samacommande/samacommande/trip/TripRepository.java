package sn.samacommande.samacommande.trip;

import java.time.Instant;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TripRepository extends JpaRepository<Trip, Long> {

    List<Trip> findByStatusAndClosesAtAfterOrderByDepartsAtAsc(
        TripStatus status, Instant now
    );

    @org.springframework.data.jpa.repository.Lock(jakarta.persistence.LockModeType.PESSIMISTIC_WRITE)
    @org.springframework.data.jpa.repository.Query("select t from Trip t where t.id = :id")
    java.util.Optional<Trip> findForUpdate(@org.springframework.data.repository.query.Param("id") Long id);
}