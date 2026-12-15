import { toast } from 'vue3-toastify'
import { errorMessage } from '@/stores/auth'

/**
 * Runs an API call for a button: shows the backend's error message on failure,
 * and an optional success message. Returns the result, or null if it failed.
 */
export async function runAction(action, successMessage) {
  try {
    const result = await action()
    if (successMessage) toast.success(successMessage)
    return result
  } catch (error) {
    toast.error(errorMessage(error))
    return null
  }
}
