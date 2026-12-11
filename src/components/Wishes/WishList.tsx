import WishItem from "@/components/Wishes/WishItem";
import type { Wish } from "@/types/api";

interface WishListProps {
  wishes: Wish[];
}

export default function WishList({ wishes }: WishListProps) {
  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
      {wishes.map((wish) => (
        <WishItem key={wish.id} wish={wish} />
      ))}
    </div>
  );
}
