import { useEffect, useState } from 'react'
import UpdatedAgo from '@/components/shared/UpdatedAgo.component'

type UpdatedAgoContainerProps = {
	updatedAt: string | null
	className?: string
}

// Ticks on its own every second, so the page around it doesn't re-render with it.
function UpdatedAgoContainer({ updatedAt, className }: UpdatedAgoContainerProps) {
	const [now, setNow] = useState(() => new Date())

	useEffect(() => {
		const timer = setInterval(() => setNow(new Date()), 1000)
		return () => clearInterval(timer)
	}, [])

	return <UpdatedAgo updatedAt={updatedAt} now={now} className={className} />
}

export default UpdatedAgoContainer
