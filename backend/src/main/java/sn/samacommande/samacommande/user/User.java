package sn.samacommande.samacommande.user;

import java.time.Duration;
import java.time.Instant;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "users")
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "first_name", nullable = false)
    private String firstName;

    @Column(name = "last_name", nullable = false)
    private String lastName;

    @Column(nullable = false, unique = true)
    private String phone;

    @Column(name = "pin_hash", nullable = false)
    private String pinHash;

    @Column(nullable = false)
    private char pavilion;

    @Column(name = "room_number", nullable = false)
    private int roomNumber;

    @Column(name = "is_courier", nullable = false)
    private boolean courier;

    @Column(name = "is_admin", nullable = false)
    private boolean admin;

    @Column(name = "is_suspended", nullable = false)
    private boolean suspended;

    @Column(name = "failed_attempts", nullable = false)
    private int failedAttempts;

    @Column(name = "locked_until")
    private Instant lockedUntil;

    protected User() {
        // requis par JPA
    }

    public User(String firstName, String lastName, String phone, String pinHash, char pavilion, int roomNumber) {
        this.firstName = firstName;
        this.lastName = lastName;
        this.phone = phone;
        this.pinHash = pinHash;
        this.pavilion = pavilion;
        this.roomNumber = roomNumber;
    }

    public Long getId() { return id; }
    public String getFirstName() { return firstName; }
    public String getLastName() { return lastName; }
    public String getPhone() { return phone; }
    public String getPinHash() { return pinHash; }
    public char getPavilion() { return pavilion; }
    public int getRoomNumber() { return roomNumber; }
    public boolean isCourier() { return courier; }
    public void approveCourier() { this.courier = true; }
    public boolean isAdmin() { return admin; }
    public boolean isSuspended() { return suspended; }

    public boolean isLocked(Instant now) {
        return lockedUntil != null && lockedUntil.isAfter(now);
    }

    public void registerFailure(int maxAttempts, Duration lockDuration, Instant now) {
        failedAttempts++;
        if (failedAttempts >= maxAttempts) {
            lockedUntil = now.plus(lockDuration);
            failedAttempts = 0;
        }
    }

    public void resetFailures() {
        failedAttempts = 0;
        lockedUntil = null;
    }
}
