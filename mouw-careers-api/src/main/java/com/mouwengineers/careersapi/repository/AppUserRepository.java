package com.mouwengineering.careersapi.repository;

import com.mouwengineering.careersapi.model.AppUser;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface AppUserRepository extends JpaRepository<AppUser, Long> {
    Optional<AppUser> findByUsername(String username);

    Optional<AppUser> findByUsernameIgnoreCase(String username);

    Optional<AppUser> findByEmailIgnoreCase(String email);

    boolean existsByEmailIgnoreCase(String email);

    boolean existsByEmployeeCodeIgnoreCase(String employeeCode);

    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query(value = "delete from employee_projects where project_id = :projectId", nativeQuery = true)
    int deleteAssignmentsByProjectId(@Param("projectId") Long projectId);

    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query(value = "delete from employee_projects where user_id = :userId", nativeQuery = true)
    int deleteAssignmentsByUserId(@Param("userId") Long userId);

    default Optional<AppUser> findByUsernameOrEmailIgnoreCase(String usernameOrEmail) {
        return findByUsernameIgnoreCase(usernameOrEmail)
                .or(() -> findByEmailIgnoreCase(usernameOrEmail));
    }
}
