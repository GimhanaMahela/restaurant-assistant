import { Annotation } from "@langchain/langgraph";

export const RestaurantState = Annotation.Root({
  userMessage: Annotation<string>,

  messages: Annotation<Array<{ role: string; content: string }>>({
    reducer: (left, right) => left.concat(right),
    default: () => [],
  }),

  intent: Annotation<string>({
    reducer: (_prev, next) => next,
    default: () => "",
  }),

  sessionId: Annotation<string>,

  retrievedDocs: Annotation<string>({
    reducer: (_prev, next) => next,
    default: () => "",
  }),

  response: Annotation<string>({
    reducer: (_prev, next) => next,
    default: () => "",
  }),

  orderUpdate: Annotation<Record<string, unknown> | null>({
    reducer: (_prev, next) => next,
    default: () => null,
  }),
});

export type RestaurantStateType = typeof RestaurantState.State;
