package sn.samacommande.samacommande.shop;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "shops")
public class Shop {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String name;

    @Column(name = "is_partner", nullable = false)
    private boolean partner;

    @Column(name = "contact_phone")
    private String contactPhone;

    @Column(name = "is_active", nullable = false)
    private boolean active;

    protected Shop() {
        // requis par JPA
    }

    public Long getId() { return id; }
    public String getName() { return name; }
    public boolean isPartner() { return partner; }
    public String getContactPhone() { return contactPhone; }
    public boolean isActive() { return active; }
}