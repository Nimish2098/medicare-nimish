package com.medicare.healthcare.domain.repository;

import com.medicare.healthcare.domain.model.Role;
import com.medicare.healthcare.domain.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User,Long>
{
  Optional<User> findByEmail(String email);
  boolean existByEmail(String email);
  boolean existsByRole(Role role);
}
