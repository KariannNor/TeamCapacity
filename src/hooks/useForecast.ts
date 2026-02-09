import { useMemo } from "react";
import { useCapacityContext } from "@/context/CapacityContext";
import { generateForecasts } from "@/utils/capacityCalculations";

export function useForecast(monthsAhead: number = 4) {
  const { members, projects, allocations } = useCapacityContext();

  return useMemo(
    () => generateForecasts(members, projects, allocations, monthsAhead),
    [members, projects, allocations, monthsAhead],
  );
}
