import { differenceInCalendarDays, differenceInHours } from 'date-fns'
import type { Issue, IssueSeverity, IssueType } from '@/redux/types/Alert.type'
import type { Partner, Voucher } from '@/redux/types/Partner.type'
import type { Thresholds } from '@/redux/types/Settings.type'
import { Utils } from './Utils'

export type PartnerStatus = 'critical' | 'warning' | 'healthy' | 'inactive' | 'unconfigured'

export type PartnerMetrics = {
	voucherCount: number
	awarded: number
	claimed: number
	attempts: number
	redeemed: number
	expired: number
	stock: number
	pool: number
	revenue: number
	conversion: number | null
	successRate: number | null
	redemptionRate: number | null
	lastClaimedAt: string | null
}

export type VoucherMetrics = {
	stockPercent: number | null
	conversion: number | null
	successRate: number | null
	redemptionRate: number | null
	expiryRate: number | null
	daysLeft: number
}

const INACTIVE_AFTER_DAYS = 30

export const ISSUE_LABELS: Record<IssueType, string> = {
	low_stock: 'Low stock',
	data_integrity: 'Data integrity',
	success_rate: 'Success rate',
	ending_soon: 'Ending soon',
	stalled: 'Stalled',
	high_expiry: 'High expiry',
	stock_out: 'Stock-out',
	provisioning: 'Provisioning failed',
}

const SEVERITY_ORDER: Record<IssueSeverity, number> = { critical: 0, warning: 1 }

export class Health {
	static getVouchers = (partner: Partner): Voucher[] =>
		partner.groups.flatMap(group => group.vouchers)

	static getVoucherMetrics = (voucher: Voucher, now: Date = new Date()): VoucherMetrics => ({
		stockPercent: Utils.ratio(voucher.stock, voucher.pool),
		conversion: Utils.ratio(voucher.claimed, voucher.awarded),
		successRate: Utils.ratio(voucher.claimed, voucher.attempts),
		redemptionRate: Utils.ratio(voucher.redeemed, voucher.claimed),
		expiryRate: Utils.ratio(voucher.expired, voucher.claimed),
		daysLeft: Utils.daysUntil(voucher.end_at, now),
	})

	static getPartnerMetrics = (partner: Partner): PartnerMetrics => {
		const vouchers = Health.getVouchers(partner)
		const conversionVouchers = partner.groups
			.filter(group => !group.excluded_from_conversion)
			.flatMap(group => group.vouchers)

		const sum = (list: Voucher[], key: keyof Voucher) =>
			list.reduce((total, item) => total + (item[key] as number), 0)

		const lastClaimedAt = vouchers
			.map(item => item.last_claimed_at)
			.filter((value): value is string => value !== null)
			.sort()
			.at(-1)

		const awarded = sum(vouchers, 'awarded')
		const claimed = sum(vouchers, 'claimed')

		return {
			voucherCount: vouchers.length,
			awarded,
			claimed,
			attempts: sum(vouchers, 'attempts'),
			redeemed: sum(vouchers, 'redeemed'),
			expired: sum(vouchers, 'expired'),
			stock: sum(vouchers, 'stock'),
			pool: sum(vouchers, 'pool'),
			revenue: vouchers.reduce((total, item) => total + item.redeemed * item.value, 0),
			conversion: Utils.ratio(
				sum(conversionVouchers, 'claimed'),
				sum(conversionVouchers, 'awarded')
			),
			successRate: Utils.ratio(claimed, sum(vouchers, 'attempts')),
			redemptionRate: Utils.ratio(sum(vouchers, 'redeemed'), claimed),
			lastClaimedAt: lastClaimedAt ?? null,
		}
	}

	static isPartnerInactive = (partner: Partner, now: Date = new Date()): boolean => {
		const vouchers = Health.getVouchers(partner)
		if (!vouchers.some(item => item.status === 'active')) return true

		const { lastClaimedAt } = Health.getPartnerMetrics(partner)
		return (
			lastClaimedAt !== null &&
			differenceInCalendarDays(now, new Date(lastClaimedAt)) > INACTIVE_AFTER_DAYS
		)
	}

	static getVoucherIssues = (
		partner: Partner,
		voucher: Voucher,
		thresholds: Thresholds,
		now: Date = new Date()
	): Issue[] => {
		const issues: Issue[] = []
		const metrics = Health.getVoucherMetrics(voucher, now)

		const addIssue = (
			type: IssueType,
			severity: IssueSeverity,
			message: string,
			metric: string
		) =>
			issues.push({
				id: `${partner.ref}:${voucher.ref}:${type}`,
				partner_ref: partner.ref,
				partner_name: partner.name,
				voucher_ref: voucher.ref,
				voucher_name: voucher.name,
				severity,
				type,
				message,
				metric,
			})

		// Customers are left without their reward, so this applies even once a voucher has ended.
		if (voucher.provision_errors > 0) {
			addIssue(
				'provisioning',
				'critical',
				`${Utils.formatFullNumber(voucher.provision_errors)} rewards failed to provision`,
				`${Utils.formatFullNumber(voucher.provision_errors)} failed`
			)
		}

		if (voucher.status !== 'active') return issues

		const stockPercent = metrics.stockPercent ?? 0
		let hasStockIssue = true

		if (voucher.pool <= 0) {
			addIssue('low_stock', 'warning', 'No stock allocated yet', 'No allocation')
		} else if (voucher.stock <= 0) {
			addIssue(
				'low_stock',
				'critical',
				'Out of stock on a live voucher',
				`0 / ${Utils.formatFullNumber(voucher.pool)}`
			)
		} else if (stockPercent < thresholds.stock_critical) {
			addIssue(
				'low_stock',
				'critical',
				`Stock critically low (${stockPercent.toFixed(1)}% left)`,
				`${stockPercent.toFixed(1)}% stock`
			)
		} else if (stockPercent < thresholds.stock_warning) {
			addIssue(
				'low_stock',
				'warning',
				`Stock running low (${stockPercent.toFixed(1)}% left)`,
				`${stockPercent.toFixed(1)}% stock`
			)
		} else {
			hasStockIssue = false
		}

		if (voucher.live < 0) {
			addIssue(
				'data_integrity',
				'critical',
				'Data integrity issue — check reconciliation (rewardsLive negative)',
				'rewardsLive negative'
			)
		}

		if (voucher.attempts >= thresholds.min_attempts && metrics.successRate !== null) {
			const rate = metrics.successRate

			if (rate < thresholds.success_critical) {
				addIssue(
					'success_rate',
					'critical',
					`Success rate ${rate.toFixed(1)}% is below ${thresholds.success_critical}%`,
					`${rate.toFixed(1)}%`
				)
			} else if (rate < thresholds.success_warning) {
				addIssue(
					'success_rate',
					'warning',
					`Success rate ${rate.toFixed(1)}% is below ${thresholds.success_warning}%`,
					`${rate.toFixed(1)}%`
				)
			}
		}

		if (metrics.daysLeft >= 0 && metrics.daysLeft <= thresholds.ending_soon_days) {
			const daysLeftHours = metrics.daysLeft * 24

			addIssue(
				'ending_soon',
				'warning',
				metrics.daysLeft === 0
					? 'Campaign ends today'
					: `Campaign ends in ${Utils.formatHours(daysLeftHours, false, now)}`,
				metrics.daysLeft === 0
					? 'Ends today'
					: `${Utils.formatHours(daysLeftHours, true, now)} left`
			)
		}

		if (voucher.last_claimed_at && voucher.stock > 0) {
			const lastClaimedAt = new Date(voucher.last_claimed_at)
			const hours = differenceInHours(now, lastClaimedAt)

			if (hours >= thresholds.stalled_hours) {
				addIssue(
					'stalled',
					'warning',
					`No claims in ${Utils.formatDuration(lastClaimedAt, now)}`,
					Utils.formatDuration(lastClaimedAt, now, true)
				)
			}
		}

		if (metrics.expiryRate !== null && metrics.expiryRate > thresholds.high_expiry) {
			addIssue(
				'high_expiry',
				'warning',
				`High expiry rate (${metrics.expiryRate.toFixed(0)}% of claimed)`,
				`${metrics.expiryRate.toFixed(0)}% expired`
			)
		}

		if (!hasStockIssue) {
			const daysRunning = Math.max(
				1,
				differenceInCalendarDays(now, new Date(voucher.start_at))
			)
			const awardedPerDay = voucher.awarded / daysRunning
			const daysToStockOut = awardedPerDay > 0 ? voucher.stock / awardedPerDay : Infinity

			if (daysToStockOut < thresholds.stock_out_days) {
				const days = Math.max(1, Math.floor(daysToStockOut))
				addIssue(
					'stock_out',
					'warning',
					`Projected to run out of stock in ${Utils.formatHours(days * 24, false, now)}`,
					`${Utils.formatHours(days * 24, true, now)} to stock-out`
				)
			}
		}

		return issues
	}

	static getPartnerIssues = (
		partner: Partner,
		thresholds: Thresholds,
		now: Date = new Date()
	): Issue[] => {
		const isInactive = Health.isPartnerInactive(partner, now)

		// Inactive partners only report failed provisions, which still leave customers waiting.
		return Health.getVouchers(partner)
			.flatMap(voucher => Health.getVoucherIssues(partner, voucher, thresholds, now))
			.filter(issue => !isInactive || issue.type === 'provisioning')
			.sort((a, b) => SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity])
	}

	static getAllIssues = (
		partners: Partner[],
		thresholds: Thresholds,
		now: Date = new Date()
	): Issue[] =>
		partners
			.flatMap(partner => Health.getPartnerIssues(partner, thresholds, now))
			.sort((a, b) => SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity])

	static getPartnerStatus = (
		partner: Partner,
		issues: Issue[],
		now: Date = new Date()
	): PartnerStatus => {
		if (Health.getVouchers(partner).length === 0) return 'unconfigured'
		if (Health.isPartnerInactive(partner, now)) return 'inactive'
		if (issues.some(issue => issue.severity === 'critical')) return 'critical'
		if (issues.length > 0) return 'warning'
		return 'healthy'
	}
}
