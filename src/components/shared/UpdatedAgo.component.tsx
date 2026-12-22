import { Utils } from '@/utils/Utils'

type UpdatedAgoProps = {
	updatedAt: string | null
	now: Date
	className?: string
}

function UpdatedAgo({ updatedAt, now, className }: UpdatedAgoProps) {
	return (
		<span className={className}>
			{updatedAt === null
				? 'Loading…'
				: `Updated ${Utils.formatDuration(new Date(updatedAt), now, true)} ago`}
		</span>
	)
}

export default UpdatedAgo
