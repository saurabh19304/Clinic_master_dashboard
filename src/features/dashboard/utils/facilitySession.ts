const FACILITY_CONFIRMED_KEY = 'welldone_facility_session_confirmed'
const MOCK_ACTIVE_FACILITY_KEY = 'welldone_mock_active_facility_id'

/**
 * Checks whether the multi-facility selection has been confirmed for the current browser session.
 */
export const isFacilitySessionConfirmed = (): boolean => {
  try {
    return sessionStorage.getItem(FACILITY_CONFIRMED_KEY) === 'true'
  } catch {
    return false
  }
}

/**
 * Marks the facility selection as confirmed for the current session.
 */
export const setFacilitySessionConfirmed = (confirmed = true): void => {
  try {
    if (confirmed) {
      sessionStorage.setItem(FACILITY_CONFIRMED_KEY, 'true')
    } else {
      sessionStorage.removeItem(FACILITY_CONFIRMED_KEY)
    }
  } catch (err) {
    console.warn('[facilitySession] Failed to persist facility session flag:', err)
  }
}

/**
 * Retrieves the currently active mock facility ID from session storage.
 */
export const getStoredMockFacilityId = (): number | string | null => {
  try {
    const raw = sessionStorage.getItem(MOCK_ACTIVE_FACILITY_KEY)
    if (!raw) return null
    const num = Number(raw)
    return isNaN(num) ? raw : num
  } catch {
    return null
  }
}

/**
 * Persists the selected mock facility ID in session storage.
 */
export const setStoredMockFacilityId = (id: number | string | null): void => {
  try {
    if (id !== null && id !== undefined) {
      sessionStorage.setItem(MOCK_ACTIVE_FACILITY_KEY, String(id))
    } else {
      sessionStorage.removeItem(MOCK_ACTIVE_FACILITY_KEY)
    }
  } catch (err) {
    console.warn('[facilitySession] Failed to persist mock facility ID:', err)
  }
}

/**
 * Completely purges facility session confirmation and mock facility selection.
 */
export const clearFacilitySession = (): void => {
  try {
    sessionStorage.removeItem(FACILITY_CONFIRMED_KEY)
    sessionStorage.removeItem(MOCK_ACTIVE_FACILITY_KEY)
  } catch (err) {
    console.warn('[facilitySession] Failed to clear facility session:', err)
  }
}
