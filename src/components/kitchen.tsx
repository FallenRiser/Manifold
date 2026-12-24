import { RowTable, Tables } from "@/components/dbDraw";

// The three tables behind every page on relational algebra, tuple calculus and SQL. KITCHEN_SETUP in
// lib/runtimeSetup.ts holds the same rows for the Run button, and scripts/math_cases.py compares the two.
export const COOK = "1 Ana Pune | 2 Ben Goa | 3 Cem Pune | 4 Dia Delhi";
export const DISH = "s soup 4 | p pasta 9 | c curry 7 | t tart 6";
export const MAKES = "1 s 5 | 1 p 3 | 1 c 4 | 2 s 4 | 2 c 2 | 3 p 5";

export function Kitchen() {
  return (
    <Tables>
      <RowTable name="Cook" cols="cook* name town" rows={COOK} />
      <RowTable name="Dish" cols="dish* title price" rows={DISH} />
      <RowTable name="Makes" cols="cook*> dish*> stars" rows={MAKES} />
    </Tables>
  );
}
