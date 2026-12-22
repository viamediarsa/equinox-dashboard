import { Info } from 'lucide-react'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'

type InfoTipProps = {
	text: string
}

function InfoTip({ text }: InfoTipProps) {
	return (
		<Tooltip>
			<TooltipTrigger asChild>
				<button
					type="button"
					aria-label={text}
					className="inline-flex text-muted-foreground/70 hover:text-foreground"
				>
					<Info className="size-3.5" aria-hidden />
				</button>
			</TooltipTrigger>
			<TooltipContent className="max-w-60">{text}</TooltipContent>
		</Tooltip>
	)
}

export default InfoTip
