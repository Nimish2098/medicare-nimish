package com.medicare.healthcare.pharmacy.repository;

import com.medicare.healthcare.pharmacy.entity.PharmacySaleItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface PharmacySaleItemRepository extends JpaRepository<PharmacySaleItem,Long>
{
  @Query("""
    SELECT COALESCE(SUM(si.quantity), 0)
    FROM PharmacySaleItem si
    WHERE si.prescriptionItem.id = :prescriptionItemId
""")
  Long getTotalDispensedQuantity(
      @Param("prescriptionItemId") Long prescriptionItemId
  );
}
