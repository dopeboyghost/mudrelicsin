import { createFileRoute } from "@tanstack/react-router";
import { WearableCatalog } from "@/components/wearable-catalog";

export const Route = createFileRoute("/wearables")({ component: WearableCatalog });
