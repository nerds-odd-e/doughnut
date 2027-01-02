package com.odde.donut.controllers.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.odde.donut.entities.User;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

@JsonIgnoreProperties(ignoreUnknown = true)
public record CreateUserRequest(@NotNull @Size(min = 1, max = User.MAX_NAME_LENGTH) String name) {}
