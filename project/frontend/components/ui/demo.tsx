import { Loader2Icon } from "lucide-react";

import { Button } from "@/components/ui/button";

export function Button08() {
  return (
    <Button>
      <Loader2Icon
        size={16}
        strokeWidth={1.5}
        data-icon="inline-start"
        className="mr-1 animate-spin"
      />
      Saving
    </Button>
  );
}

export default Button08;
