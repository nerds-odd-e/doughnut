package com.odde.donut.entities;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.odde.donut.controllers.dto.CircleForUserView;
import com.odde.donut.controllers.dto.NotebooksViewedByUser;
import com.odde.donut.controllers.dto.UserForOtherUserView;
import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.JoinTable;
import jakarta.persistence.ManyToMany;
import jakarta.persistence.OneToOne;
import jakarta.persistence.PrimaryKeyJoinColumn;
import jakarta.persistence.Table;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.ArrayList;
import java.util.List;
import java.util.Random;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "circle")
public class Circle extends EntityIdentifiedByIdOnly {
  public static final int MAX_NAME_LENGTH = 255;

  @NotNull
  @Size(min = 1, max = MAX_NAME_LENGTH)
  @Getter
  @Setter
  private String name;

  @Getter
  @Column(name = "invitation_code")
  @JsonIgnore
  private final String invitationCode = generateRandomInvitationCode(15);

  @JoinTable(
      name = "circle_user",
      joinColumns = {
        @JoinColumn(name = "circle_id", referencedColumnName = "id", nullable = false)
      },
      inverseJoinColumns = {
        @JoinColumn(name = "user_id", referencedColumnName = "id", nullable = false)
      })
  @ManyToMany
  @JsonIgnore
  @Getter
  private final List<User> members = new ArrayList<>();

  @OneToOne(mappedBy = "circle", cascade = CascadeType.ALL)
  @PrimaryKeyJoinColumn
  @JsonIgnore
  @Getter
  @Setter
  private Ownership ownership = new Ownership();

  public Circle() {
    ownership.setCircle(this);
  }

  private static String generateRandomInvitationCode(int targetStringLength) {
    int leftLimit = 48; // numeral '0'
    int rightLimit = 122; // letter 'z'
    Random random = new Random();

    return random
        .ints(leftLimit, rightLimit + 1)
        .filter(i -> (i <= 57 || i >= 65) && (i <= 90 || i >= 97))
        .limit(targetStringLength)
        .collect(StringBuilder::new, StringBuilder::appendCodePoint, StringBuilder::append)
        .toString();
  }

  public CircleForUserView jsonCircleForUserView(NotebooksViewedByUser notebooksViewedByUser) {
    CircleForUserView circleForUserView = new CircleForUserView();
    circleForUserView.setId(this.getId());
    circleForUserView.setName(this.getName());
    circleForUserView.setInvitationCode(this.getInvitationCode());
    circleForUserView.setNotebooks(notebooksViewedByUser);
    circleForUserView.setMembers(UserForOtherUserView.fromList(this.getMembers()));
    return circleForUserView;
  }
}
