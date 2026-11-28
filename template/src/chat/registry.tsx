import {
  createChatRegistry,
  type ChatRegistrySurfaces,
} from "@phmt/chat-catalog";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const surfaces: ChatRegistrySurfaces = {
  Button: ({ type, variant, onClick, children }) => (
    <Button type={type} variant={variant ?? "default"} onClick={onClick}>
      {children}
    </Button>
  ),
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
};

const { registry, ChatSpecRenderer } = createChatRegistry(surfaces);

export { ChatSpecRenderer, registry };