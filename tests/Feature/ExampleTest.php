<?php

test('home route redirects unauthenticated visitors to login', function () {
    $response = $this->get(route('home'));

    $response->assertRedirect('/login');
});
