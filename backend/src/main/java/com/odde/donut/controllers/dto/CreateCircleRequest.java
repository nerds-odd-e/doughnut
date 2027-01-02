package com.odde.donut.controllers.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.odde.donut.entities.Circle;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

@JsonIgnoreProperties(ignoreUnknown = true)
public record CreateCircleRequest(
    @NotNull @Size(min = 1, max = Circle.MAX_NAME_LENGTH) String name) {}
