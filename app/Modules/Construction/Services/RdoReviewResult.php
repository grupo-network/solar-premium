<?php

namespace App\Modules\Construction\Services;

class RdoReviewResult
{
    public function __construct(
        protected bool $approved = false,
        protected bool $notificationDispatched = false
    ) {}

    public function isApproved(): bool
    {
        return $this->approved;
    }

    public function hasNotificationDispatched(): bool
    {
        return $this->notificationDispatched;
    }
}
