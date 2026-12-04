import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/shared/components/ui/carousel.js";
import Autoplay from "embla-carousel-autoplay";
import { CarouselCaption } from "@/features/auth/components/CarouselCaption.js";
import imageOne from "../../../assets/images/login-photo-1.avif";
import imageTwo from "../../../assets/images/login-photo-2.avif";
import imageThree from "../../../assets/images/login-photo-3.jpg";

const LoginImageCarousel = () => {
  return (
    <div className="relative hidden min-h-screen overflow-hidden bg-card lg:block">
      <Carousel className="h-full w-full" plugins={[Autoplay({ delay: 6000 })]}>
        <CarouselContent className="ml-0 h-screen">
          {/* Slide 1 - Stories */}
          <CarouselItem className="relative h-screen pl-0">
            <img
              src={imageOne}
              alt="Stories and folklore placeholder"
              className="absolute inset-0 h-full w-full object-cover"
            />

            {/* Dark Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-background/95 via-background/35 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-br from-primary/15 via-transparent to-transparent" />

            {/* Image Caption */}
            <CarouselCaption
              category="share"
              title="Got a favorite cryptid?"
              description="Share a story, theory, or curious find with people who love the unexplained."
            />
          </CarouselItem>

          {/* Slide 2 - Discover */}
          <CarouselItem className="relative h-screen pl-0">
            <img
              src={imageTwo}
              alt="Discover placeholder"
              className="absolute inset-0 h-full w-full object-cover"
            />

            {/* Add a different caption and overlay here */}

            {/* Image Caption */}
            <CarouselCaption
              category="Explore"
              title="Curious about the unexplained?"
              description="Explore cryptids, folklore, strange stories, and mysteries from around the world."
            />
          </CarouselItem>

          {/* Slide 3 - Community */}
          <CarouselItem className="relative h-screen pl-0">
            <img
              src={imageThree}
              alt="Community placeholder"
              className="absolute inset-0 h-full w-full object-cover"
            />

            {/* Add a different caption and overlay here */}

            {/* Image Caption */}
            <CarouselCaption
              category="Connect"
              title="Find your people."
              description="Join conversations, trade theories, and meet fellow enthusiasts who love the unexplained."
            />
          </CarouselItem>
        </CarouselContent>

        <CarouselPrevious className="left-6" />
        <CarouselNext className="right-6 " />
      </Carousel>
    </div>
  );
};

export { LoginImageCarousel };
