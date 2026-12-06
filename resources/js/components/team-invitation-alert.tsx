import { InfoIcon } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import type { TeamInvitationContext } from '@/types';

type Props = {
    invitation: TeamInvitationContext;
    action: 'Log in' | 'Register';
};

export default function TeamInvitationAlert({ invitation, action }: Props) {
    return (
        <Alert
            data-test="team-invitation-alert"
            className="border-border-subtle bg-secondary-container text-on-secondary-container [&>svg]:text-secondary"
        >
            <InfoIcon />
            <AlertDescription className="text-on-secondary-container">
                {action === 'Log in' ? 'Entre' : 'Crie sua conta'} para
                participar da equipe "{invitation.teamName}".
            </AlertDescription>
        </Alert>
    );
}
