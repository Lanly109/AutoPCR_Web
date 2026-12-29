import { Box } from '@chakra-ui/react'
import { DashBoard } from '@components/Account/DashBoard'
import { createFileRoute } from '@tanstack/react-router'

function AccountOverview() {
    return (
        <Box>
            <DashBoard />
        </Box>
    )
}

export const Route = createFileRoute('/daily/_sidebar/account/')({
    component: AccountOverview,
})
