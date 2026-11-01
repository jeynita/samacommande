package sn.samacommande.samacommande.shop;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ShopRepository extends JpaRepository<Shop, Long> {

    List<Shop> findByActiveTrueOrderByNameAsc();
}