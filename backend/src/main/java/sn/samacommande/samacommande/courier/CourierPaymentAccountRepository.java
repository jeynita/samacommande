package sn.samacommande.samacommande.courier;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

public interface CourierPaymentAccountRepository
        extends JpaRepository<CourierPaymentAccount, CourierPaymentAccountId> {

    List<CourierPaymentAccount> findByUserId(Long userId);

    Optional<CourierPaymentAccount> findByUserIdAndPaymentProvider(
        Long userId,
        PaymentProvider paymentProvider
    );
}
