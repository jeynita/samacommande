package sn.samacommande.samacommande.courier;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CourierProfileRepository extends JpaRepository<CourierProfile, Long> {

    boolean existsByUserId(Long userId);

    Optional<CourierProfile> findByUserId(Long userId);

    List<CourierProfile> findByStatusOrderByUserIdAsc(CourierProfileStatus status);
}
