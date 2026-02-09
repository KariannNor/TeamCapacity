import { useMemo } from "react";
import { useCapacityContext } from "@/context/CapacityContext";
import { calculateMemberCapacities } from "@/utils/capacityCalculations";

export function useCurrentCapacities() {
  const { members, projects, allocations } = useCapacityContext();

  return useMemo(() => {
    const now = new Date();
    const periodStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const periodEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0);

    return calculateMemberCapacities(
      members, projects, allocations, periodStart, periodEnd,
    );
  }, [members, projects, allocations]);
}
