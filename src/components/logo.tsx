import { cn } from "@/lib/utils";
import type { SVGProps } from "react";

export function MealMuseLogo(props: SVGProps<SVGSVGElement>) {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={cn("w-6 h-6", props.className)}
            {...props}
        >
            <path d="M12 2.75l.93 1.9 1.9.93-1.9.93-.93 1.9-.93-1.9-1.9-.93 1.9-.93z" />
            <path d="M5 8l.5.9.9.5-.9.5-.5.9-.5-.9-.9-.5.9-.5z" />
            <path d="M19 8l.5.9.9.5-.9.5-.5.9-.5-.9-.9-.5.9-.5z" />
            <path d="M21.25 12a9.25 9.25 0 1 1-18.5 0 9.25 9.25 0 0 1 18.5 0Z" />
            <path d="M12 12a9.25 9.25 0 0 0 9.25-9.25" />
        </svg>
    );
}
