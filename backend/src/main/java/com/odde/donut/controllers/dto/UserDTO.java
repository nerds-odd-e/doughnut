package com.odde.donut.controllers.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.odde.donut.entities.User;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@JsonIgnoreProperties(ignoreUnknown = true)
public class UserDTO {

  @NotNull
  @Size(min = 1, max = User.MAX_NAME_LENGTH)
  @Getter
  @Setter
  private String name;

  @Getter @Setter private Integer dailyAssimilationCount = 15;

  @Getter @Setter private Boolean healthRemoveEmptyFoldersDefault = false;

  @Getter @Setter private Boolean dailyProbeEnabled;
}
