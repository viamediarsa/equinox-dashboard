import { isAxiosError } from 'axios'
import { apiGet } from '../Api.handler'
import { isSampleMode } from '../Api.config'
import { EQUINOX_ENDPOINTS } from '../Endpoints'
import type { EquinoxSessionResponse } from '../Equinox.type'
import type { SessionApiResponse } from '@/redux/types/Auth.type'

export class AuthService {
	// Sample mode has no server and therefore no Draco session.
	static getSession = async (): Promise<SessionApiResponse | null> => {
		if (isSampleMode()) return null

		try {
			const response = await apiGet<EquinoxSessionResponse>(EQUINOX_ENDPOINTS.SESSION())
			return { success: true, user: response.user, tenant_partner: response.tenant_partner }
		} catch (error) {
			return {
				success: false,
				isUnauthorized: isAxiosError(error) && error.response?.status === 401,
			}
		}
	}
}
