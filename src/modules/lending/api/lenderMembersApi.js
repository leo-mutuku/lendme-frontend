import client from '@/services'

/** Lender: members who borrowed from me or sent a request to my offers. /api/v1/lender/members */
export default {
  async mine() {
    return (await client.get('/lender/members')).data
  },
}
