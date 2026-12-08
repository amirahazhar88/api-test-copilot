export async function getBookings() {
    const response = await fetch(`${process.env.BASE_URL}/booking`);
    const text = await response.text();
    return { status: response.status, body: text };
}

export async function createBooking(data: object) {
    const response = await fetch(`${process.env.BASE_URL}/booking`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
        },
        body: JSON.stringify(data),
    });
    const text = await response.text();
    return { status: response.status, body: text };
}

export const toolDefinitions = [
    {
        type: 'function' as const,
        function: {
            name: 'get_bookings',
            description: 'Get all bookings from the Restful Booker API',
            parameters: {
                type: 'object',
                properties: {},
            },
        },
    },
    {
        type: 'function' as const,
        function: {
            name: 'create_booking',
            description: 'Create a new booking in the Restful Booker API',
            parameters: {
                type: 'object',
                properties: {
                    firstname: { type: 'string', description: 'First name of the guest' },
                    lastname: { type: 'string', description: 'Last name of the guest' },
                    totalprice: { type: 'number', description: 'Total price of the booking' },
                    depositpaid: { type: 'boolean', description: 'Whether a deposit has been paid' },
                    bookingdates: {
                        type: 'object',
                        properties: {
                            checkin: { type: 'string', description: 'Check-in date in YYYY-MM-DD format' },
                            checkout: { type: 'string', description: 'Check-out date in YYYY-MM-DD format' },
                        },
                        required: ['checkin', 'checkout'],
                    },
                    additionalneeds: { type: 'string', description: 'Additional needs for the booking' },
                },
                required: ['firstname', 'lastname', 'totalprice', 'depositpaid', 'bookingdates'],
            },
        }
    }
];

export const toolFunctions: Record<string, (args: any) => Promise<unknown>> = {
  get_bookings: () => getBookings(),
  create_booking: (args: any) => createBooking(args),
};
