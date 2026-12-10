import { ArrowLeftIcon, ArrowRightIcon } from "lucide-react-native";
import * as React from "react";
import { type LayoutChangeEvent, type NativeScrollEvent, type NativeSyntheticEvent, ScrollView, View } from "react-native";
import { cn } from "../lib/utils";
import { Button } from "./button";
import { Icon } from "./icon";

export interface CarouselApi {
  scrollPrev: () => void;
  scrollNext: () => void;
  scrollTo: (index: number) => void;
  selectedScrollSnap: () => number;
  canScrollPrev: () => boolean;
  canScrollNext: () => boolean;
}

type ScrollViewRef = React.ComponentRef<typeof ScrollView>;

interface CarouselContextValue {
  orientation: "horizontal" | "vertical";
  size: number;
  index: number;
  count: number;
  scrollRef: React.RefObject<ScrollViewRef | null>;
  setCount: (n: number) => void;
  onScrollEnd: (e: NativeSyntheticEvent<NativeScrollEvent>) => void;
  scrollTo: (i: number) => void;
}

const CarouselContext = React.createContext<CarouselContextValue | null>(null);

function useCarousel() {
  const ctx = React.useContext(CarouselContext);
  if (!ctx) throw new Error("Carousel parts must be used inside <Carousel>.");
  return ctx;
}

export interface CarouselProps extends React.ComponentProps<typeof View> {
  orientation?: "horizontal" | "vertical";
  /** `startIndex` is the first slide shown. */
  opts?: { startIndex?: number };
  /** Gets a small API, e.g. to read the current slide. */
  setApi?: (api: CarouselApi) => void;
}

/** Slides you swipe or step through with CarouselPrevious / CarouselNext. Each CarouselItem is one slide. */
export function Carousel({ orientation = "horizontal", opts, setApi, className, children, onLayout, ...props }: CarouselProps) {
  const [size, setSize] = React.useState(0);
  const [index, setIndex] = React.useState(opts?.startIndex ?? 0);
  const [count, setCountState] = React.useState(0);
  // CarouselContent reports its slide count from an effect, which runs before this component has mounted.
  const mounted = React.useRef(false);
  const pendingCount = React.useRef(0);
  React.useEffect(() => {
    mounted.current = true;
    setCountState(pendingCount.current);
  }, []);
  const setCount = React.useCallback((n: number) => {
    pendingCount.current = n;
    if (mounted.current) setCountState(n);
  }, []);
  const scrollRef = React.useRef<ScrollViewRef>(null);
  const horizontal = orientation === "horizontal";

  const scrollTo = React.useCallback(
    (i: number) => {
      const next = Math.max(0, Math.min(count - 1, i));
      scrollRef.current?.scrollTo(horizontal ? { x: next * size, animated: true } : { y: next * size, animated: true });
      setIndex(next);
    },
    [count, size, horizontal],
  );

  const onScrollEnd = React.useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      const offset = horizontal ? e.nativeEvent.contentOffset.x : e.nativeEvent.contentOffset.y;
      if (size > 0) setIndex(Math.round(offset / size));
    },
    [horizontal, size],
  );

  React.useEffect(() => {
    setApi?.({
      scrollPrev: () => scrollTo(index - 1),
      scrollNext: () => scrollTo(index + 1),
      scrollTo,
      selectedScrollSnap: () => index,
      canScrollPrev: () => index > 0,
      canScrollNext: () => index < count - 1,
    });
  }, [setApi, scrollTo, index, count]);

  return (
    <CarouselContext.Provider value={{ orientation, size, index, count, scrollRef, setCount, onScrollEnd, scrollTo }}>
      <View
        role="region"
        aria-roledescription="carousel"
        className={cn("relative", className)}
        onLayout={(e: LayoutChangeEvent) => {
          setSize(horizontal ? e.nativeEvent.layout.width : e.nativeEvent.layout.height);
          onLayout?.(e);
        }}
        {...props}
      >
        {children}
      </View>
    </CarouselContext.Provider>
  );
}

export function CarouselContent({ className, children, ...props }: React.ComponentProps<typeof View>) {
  const { orientation, scrollRef, onScrollEnd, setCount, size } = useCarousel();
  const n = React.Children.count(children);
  React.useEffect(() => setCount(n), [n, setCount]);
  return (
    <ScrollView
      ref={scrollRef}
      horizontal={orientation === "horizontal"}
      pagingEnabled
      showsHorizontalScrollIndicator={false}
      showsVerticalScrollIndicator={false}
      onMomentumScrollEnd={onScrollEnd}
      contentOffset={undefined}
      scrollEnabled={size > 0}
    >
      <View className={cn(orientation === "horizontal" ? "flex-row" : "flex-col", className)} {...props}>
        {children}
      </View>
    </ScrollView>
  );
}

export function CarouselItem({ className, style, ...props }: React.ComponentProps<typeof View>) {
  const { orientation, size } = useCarousel();
  return (
    <View
      role="group"
      aria-roledescription="slide"
      className={className}
      style={[orientation === "horizontal" ? { width: size } : { height: size }, style]}
      {...props}
    />
  );
}

export function CarouselPrevious({ className, variant = "outline", size = "icon", ...props }: React.ComponentProps<typeof Button>) {
  const { index, scrollTo } = useCarousel();
  return (
    <Button variant={variant} size={size} aria-label="Previous slide" disabled={index <= 0} onPress={() => scrollTo(index - 1)} className={cn("rounded-full", className)} {...props}>
      <Icon as={ArrowLeftIcon} />
    </Button>
  );
}

export function CarouselNext({ className, variant = "outline", size = "icon", ...props }: React.ComponentProps<typeof Button>) {
  const { index, count, scrollTo } = useCarousel();
  return (
    <Button variant={variant} size={size} aria-label="Next slide" disabled={index >= count - 1} onPress={() => scrollTo(index + 1)} className={cn("rounded-full", className)} {...props}>
      <Icon as={ArrowRightIcon} />
    </Button>
  );
}
