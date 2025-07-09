import { Star } from "lucide-react";
import { useState } from "react";

export function Rating({ max = 5, value = 0, onChange }) {
  const [hovered, setHovered] = useState(null);

  return (
    <div className="flex gap-1">
      {[...Array(max)].map((_, index) => {
        const isFilled = hovered !== null ? index < hovered : index < value;
        return (
          <Star
            key={index}
            size={20}
            className={`cursor-pointer transition-colors ${
              isFilled ? "text-yellow-400" : "text-gray-300"
            }`}
            onMouseEnter={() => setHovered(index + 1)}
            onMouseLeave={() => setHovered(null)}
            onClick={() => onChange?.(index + 1)}
          />
        );
      })}
    </div>
  );
}
