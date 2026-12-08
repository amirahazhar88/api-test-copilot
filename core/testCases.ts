export const validBooking = {
    firstname: 'Ali',
    lastname: 'Khan',
    totalprice: 150,
    depositpaid: true,
    bookingdates: {
        checkin: '2024-07-01',
        checkout: '2024-07-10',
    },
    additionalneeds: 'Breakfast',
};

export const testCases = [
    {
        name: 'valid booking',
        input: validBooking,
        expectedStatus: 200,    
    },
    {
        name: 'checkout date before checkin date',
        input: { ...validBooking, bookingdates: { checkin: '2024-07-10', checkout: '2024-07-01' } },
        expectedStatus: 400,       
    },
    {
        name: 'missing firstname',
        input: { ...validBooking, firstname: undefined },
        expectedStatus: 400,       
    },
    {
        name: 'total price as text, not number',   
        input : { ...validBooking, totalprice: 'one hundred' },
        expectedStatus: 400,       
    },
    {
        name: 'total price as negative number',
        input: { ...validBooking, totalprice: -100 },
        expectedStatus: 400,       
    }
];
    