import Forside from '@/app/forside/forside.tsx'
import GjesteTilgangModal from '@/app/forside/components/GjesteTilgangModal.tsx'

import { validateRequest } from '@/lib/auth/validateRequest.ts'
import { guest } from '@/lib/auth/guest.ts'

export default async function Page() {
    const { user } = await validateRequest()

    if (!user) {
        return <GjesteTilgangModal gjestebrukerAction={guest} />
    }

    return <Forside bruker={user} />
}
