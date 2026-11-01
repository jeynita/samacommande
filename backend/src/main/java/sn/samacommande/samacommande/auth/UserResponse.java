package sn.samacommande.samacommande.auth;

import sn.samacommande.samacommande.user.User;

public record UserResponse(Long id, String firstName, String lastName, String room,
                           boolean courier, boolean admin) {

    static UserResponse from(User user) {
        return new UserResponse(user.getId(), user.getFirstName(), user.getLastName(),
                user.getRoomNumber() + String.valueOf(user.getPavilion()),
                user.isCourier(), user.isAdmin());
    }
}