package com.medicare.healthcare.common.exception;

import org.springframework.dao.DataIntegrityViolationException;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.DisabledException;

import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@RestControllerAdvice
public class GlobalExceptionHandler {

  @ExceptionHandler(MethodArgumentNotValidException.class)
  public ResponseEntity<ApiError> handleValidation(
      MethodArgumentNotValidException ex
  ) {

    Map<String, String> errors = new HashMap<>();

    ex.getBindingResult().getFieldErrors()
      .forEach(error ->
                   errors.put(
                       error.getField(),
                       error.getDefaultMessage()
                   )
      );

    return buildResponse(
        HttpStatus.BAD_REQUEST,
        "Validation failed",
        errors
    );
  }

  @ExceptionHandler(ResponseStatusException.class)
  public ResponseEntity<ApiError> handleResponseStatus(
      ResponseStatusException ex
  ) {

    HttpStatus status = HttpStatus.valueOf(
        ex.getStatusCode().value()
    );

    return buildResponse(
        status,
        ex.getReason(),
        Map.of()
    );
  }

  @ExceptionHandler(BadCredentialsException.class)
  public ResponseEntity<ApiError> handleBadCredentials(
      BadCredentialsException ex
  ) {
    return buildResponse(
        HttpStatus.UNAUTHORIZED,
        "Invalid email or password",
        Map.of()
    );
  }

  @ExceptionHandler(DisabledException.class)
  public ResponseEntity<ApiError> handleDisabled(
      DisabledException ex
  ) {
    return buildResponse(
        HttpStatus.UNAUTHORIZED,
        "Account is deactivated",
        Map.of()
    );
  }

  @ExceptionHandler(DataIntegrityViolationException.class)
  public ResponseEntity<ApiError> handleDuplicate(
      DataIntegrityViolationException ex
  ) {
    return buildResponse(
        HttpStatus.CONFLICT,
        "A record with the supplied unique value already exists",
        Map.of()
    );
  }

  @ExceptionHandler(Exception.class)
  public ResponseEntity<ApiError> handleGeneral(
      Exception ex
  ) {
    return buildResponse(
        HttpStatus.INTERNAL_SERVER_ERROR,
        "An unexpected error occurred",
        Map.of()
    );
  }

  private ResponseEntity<ApiError> buildResponse(
      HttpStatus status,
      String message,
      Map<String, String> errors
  ) {

    ApiError response = new ApiError(
        LocalDateTime.now(),
        status.value(),
        status.getReasonPhrase(),
        message,
        errors
    );

    return ResponseEntity.status(status).body(response);
  }
}
