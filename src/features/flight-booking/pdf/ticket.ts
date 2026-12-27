import type { TB2BFlightBookingDetails } from '../api/types';
import { imgHostLink } from '../utils';
function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date
    .toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    })
    .toUpperCase();
}

function formatFlightDate(inputDate: string) {
  const date = new Date(inputDate);

  const weekday = date.toLocaleDateString('en-US', { weekday: 'long' }).toUpperCase();
  const day = String(date.getDate()).padStart(2, '0');
  const month = date.toLocaleString('en-US', { month: 'short' }).toUpperCase();
  return `${weekday} ${day} ${month}`;
}

function extractTime(timeString: string): string {
  const match = timeString.match(/^(\d{2}:\d{2})/);
  return match ? match[1] : timeString;
}

function extractAirportCode(airportString: string): string {
  const match = airportString.match(/\(([^,]+),([A-Z]+)\)/);
  return match ? match[2] : airportString;
}

function extractAirportName(airportString: string): string {
  const match = airportString.match(/^([^(]+)/);
  return match ? match[1].trim() : airportString;
}
function removeCheckedPrefix(text: string): string {
  return text.replace(/^Checked:\s*/, '');
}

function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${hours}hr(s) ${mins}min(s)`;
}

export function buildTicketHtml(body: TB2BFlightBookingDetails) {
  const planeUrl = 'https://www.b2b.flyfarhan.com.bd/plan2.png';
  const arrow = 'https://www.b2b.flyfarhan.com.bd/arrow.png';
  const passengerNamesHtml = body.traveler
    .map(
      (traveler) =>
        `<div class="passengerName">
      <strong>${
        traveler?.reference ? traveler?.reference?.toUpperCase() : traveler?.title
      }/${traveler.first_name?.toUpperCase()} ${traveler.last_name.toUpperCase()}</strong>
    </div>`
    )
    .join('');

  const passengerRowsHtml = body.traveler
    .map(
      (traveler) =>
        `<div class="passenger-row">
      <div class="passenger-name">${traveler.last_name?.toUpperCase()},${traveler.first_name.toUpperCase()} ${
        traveler.reference
          ? traveler.reference === 'Master'
            ? 'MSTR'
            : traveler.reference.toUpperCase()
          : traveler.title === 'Master'
            ? 'MSTR'
            : traveler.title
      }</div>
      <div class="seat-status">Check-In Required</div>
      <div class="seat-status">${traveler.baggage_description}</div>
      <div class="ticket-number">${traveler.ticket_number}</div>
    </div>`
    )
    .join('');
  // page break code
  // ${index < body.segment.length - 1 ? '<div style="page-break-before: always;"></div>' : ""}
  const flightSegmentsHtml = body.segment
    .map((segment, index) => {
      const departureDate = formatFlightDate(segment.departure_date);
      const originCode = extractAirportCode(segment.origin);
      const originName = extractAirportName(segment.origin);
      const destinationCode = extractAirportCode(segment.destination);
      const destinationName = extractAirportName(segment.destination);

      return `
        <div class="flight-segment">
          <div class="departure-header">
            <div>
              <img src="${planeUrl}" width="42px" height="42px" />
            </div>
            <div style="line-height: 14px; margin-top: 8px">
              <span style="font-size: 16px; color: #333">DEPARTURE:</span>
              <strong style="font-weight: bold; font-size: 18px; color: #222">
                ${departureDate}</strong>
              <small style="font-size: 11px; color: #636262; margin-left: 3px"
                >Please verify flight times prior to <br />
                departure</small>
            </div>
          </div>

          <div class="flight-details">
            <div
              class="airline-info"
              style="flex-basis: 30%; background: #e6e6e8; padding: 12px"
            >
              <h3 style="">${segment.airline.toUpperCase()}</h3>
              <div class="flight-number">${segment.flight_number}</div>
              <div class="biman-info">Duration:<br />${formatDuration(segment.duration)}</div>
              <div class="biman-info">
                Cabin:<br />
                ${segment.class}
              </div>
              <div class="biman-info">
                Status:<br />
                ${body.booking_status}
              </div>
            </div>

            <div class="route-info">
              <div style="flex-basis: 90%">
                <div class="route">
                  <div>
                    <div class="airport-code">${originCode}</div>
                    <div class="airport-name">${originName?.toUpperCase()}</div>
                  </div>
                  <div class="arrow"><img src="${arrow}" width="14px" height="14px"/></div>
                <div style="padding-left: 17px">
                    <div class="airport-code">${destinationCode}</div>
                    <div class="airport-name">${destinationName?.toUpperCase()}</div>
                  </div>
                </div>

                <div class="time-info">
                  <div class="time-info-content">
                    <div style="padding: 9px 8px">
                      <div class="time-title">Departing At:</div>
                      <div class="time">${extractTime(segment.departure_time)}</div>
                      <div class="terminal">Terminal:<br />Not Available</div>
                    </div>
                    <div style="padding: 9px 12px">
                      <div class="small-text">Arriving At:</div>
                      <div class="time">${extractTime(segment.arrival_time)}</div>
                      <div class="terminal">Terminal:<br />Not Available</div>
                    </div>
                  </div>
                </div>
              </div>

              <div class="aircraft-info">
                <div style="padding: 10px 10px">
                  <div style="margin-bottom: 13px">
                    <div>Aircraft:</div>
                    <div>Not Available</div>
                  </div>

                  <div style="display: flex; justify-content: space-between">
                    <div>Flight Number:</div>
                    <div>${segment.flight_number}</div>
                  </div>

                  <div>Class:<br />${segment.class}</div> 
                </div>
              </div>
            </div>
          </div>

       

          <div class="baggage-section">  
        </div>  

          <div class="passenger-table">
            <div class="header-row">
              <div class="header-cell">Passenger Name:</div>
              <div class="header-cell"      style="border-left: 1px dashed #b7b7b7; padding-left: 3px">Seats:</div>
              <div class="header-cell"      style="border-left: 1px dashed #b7b7b7; padding-left: 3px">Baggage:</div>
              <div class="header-cell"      style="border-left: 1px dashed #b7b7b7; padding-left: 3px">eTicket Receipt(s):</div>
            </div>

            ${passengerRowsHtml}
          </div>
        </div>
       
        `;
    })
    .join('');

  return `
 <!DOCTYPE html>
<html lang="en">
  <head><meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src https://www.b2b.flyfarhan.com.bd https://m360-trabill.s3.ap-south-1.amazonaws.com data:; style-src 'unsafe-inline'; font-src 'self' data:; form-action 'none'">
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Airline Ticket</title>
    <style>
      * {
        margin: 0;
        padding: 0;
        box-sizing: border-box;
      }
      .ff0 {
        font-family: sans-serif;
        visibility: hidden;
      }
      @font-face {
        font-family: ff1;
        src: url("data:application/font-woff;base64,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")
          format("woff");
      }
      .ff1 {
        font-family: ff1;
        line-height: 0.932136;
        font-style: normal;
        font-weight: normal;
        visibility: visible;
      }
      @font-face {
        font-family: ff2;
        src: url("data:application/font-woff;base64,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")
          format("woff");
      }
      .ff2 {
        font-family: ff2;
        line-height: 0.879395;
        font-style: normal;
        font-weight: bold;
        visibility: visible;
      }
      body {
        font-family: ff1, sans-serif;
        line-height: 1.2;
        padding: 25px;
        background-color: #fff;
      }

      .ticket {
        background: white;
        max-width: 794px;
        margin: 0 auto;
      }

      .header {
        padding: 8px 12px 0px;
      }

      .trip-info {
        font-weight: bold;
        font-size: 16px;
        margin-bottom: 8px;
        border-bottom: 1px solid #222;
        line-height: 16px;
      }

      .passenger-section {
        display: flex;
        justify-content: space-between;
        margin-bottom: 15px;
      }

      .reservation-section {
        display: flex;
        justify-content: space-between;
        font-size: 10px;
        border-bottom: 1px solid #3f3f3f;
      }

      .flight-segment {
        padding: 5px 12px 0px;
      }

      .departure-header {
        display: flex;
        margin-bottom: 8px;
        gap: 2px;
      }

      .flight-details {
        display: flex;
        gap: 12px;
        margin-bottom: 12px;
      }

      .airline-info h3 {
        font-size: 18px;
        font-weight: 500;
        margin-bottom: 2px;
        color: #333;
        line-height: 17px;
      }

      .flight-number {
        font-size: 18px;
        font-weight: bold;
        color: #2f2e2e;
        margin-bottom: 10px;
      }

      .route {
        display: grid;
        align-items: center;
        padding: 7px 12px 9px;
        position: relative;
        grid-template-columns: 1fr 1fr;
      }

      .airport-code {
        font-size: 19px;
      }

      .airport-name {
        font-size: 12px;
        color: #666;
      }

     .arrow {
        margin: 0 12px;
        font-size: 14px;
        position: absolute;
        left: 45%;
      }

      .time-info {
        margin-bottom: 8px;
        border-top: 1px dashed #c5c5c5;
        height: 100%;
      }

      .time-info-content {
        /* padding: 9px 12px; */
        display: grid;
        grid-template-columns: 1fr 1fr;
        height: 100%;
      }
      .time-info-content > div:first-child {
        border-right: 1px dashed #c5c5c5;
      }
      .time {
        font-size: 18px; 
        margin-top: 2px;
        color: #5f5959;
        font-weight: 600;
      }

      .terminal {
        font-size: 12px;
        color: #666;
        margin-top: 10px;
      }

      .aircraft-info {
        border-left: 1px dashed #c5c5c5;
        font-size: 11px;
        color: #4b4242;
      }

      .baggage-section {
        /* background: #f8f8f8; */
        padding: 8px;
        margin: 0px 0 4px;
        font-size: 11px;
        font-weight: 400;
        line-height: 15px;
      }

      .passenger-details {
        background: #e8e8e8;
        padding: 8px;
        display: flex;
        justify-content: space-between;
        font-size: 10px;
      }

      .footer {
        background: #d0d0d0;
        padding: 8px 12px;
        text-align: left;
        font-size: 10px;
      }

      .small-text {
        font-size: 14px;
        color: #666;
      }
      .passengerName {
        color: #232020;
        font-size: 17px;
        line-height: 20px;
      }
      .reservation {
        color: #212121;
        font-size: 14px;
        margin-right: 10px;
      }
      .reservation_code {
        font-size: 12px;
      }
      .company-info p {
        font-size: 12px;
        color: #2f2e2e;
      }

      .biman-info {
        font-size: 12px;
        font-weight: 500;
        color: #4b4242;
        margin-bottom: 10px;
      }
      .airline-info {
        position: relative;
      }
      .airline-info::after {
        content: "";
        position: absolute;
        bottom: 0;
        left: 0;
        width: 0;
        height: 0;
        border-left: 20px solid white;
        border-top: 20px solid transparent;
      }

      .route-info {
        flex-basis: 70%;
        border-left: 1px solid #ddd;
        display: flex;
        overflow: hidden;
        border-right: 1px solid #ddd;
        border-top: 2px solid #ddd;
        border-bottom: 2px solid #ddd;
      }
      .time-title {
        font-size: 12px;
        font-weight: 100;
        color: #716464;
      }

      /* passenger table */

      .header-row {
        background-color: #e8e8e8;
        display: grid;
        grid-template-columns: 1fr 1fr 1fr 1fr;
        padding: 5px 7px;
        font-size: 11px;
        border-bottom: 1px solid #ddd;
        margin-bottom: 1px;
      }

      .passenger-row {
        display: grid;
        grid-template-columns: 1fr 1fr 1fr 1fr;
        padding: 3px 6px;
        align-items: center;
        font-size: 12px;
        color: #494848;
      }

      .passenger-row:last-child {
        border-bottom: none;
      }

      .passenger-name {
        font-weight: 500;
      }

      .passenger-name::before {
        content: "» ";
        color: #666;
      }

     .seat-status {
        color: #333;
        border-left: 1px dashed #b7b7b7;
        padding-left: 3px;
      }

    .ticket-number {
        color: #333;
        font-family: monospace;
        border-left: 1px dashed #b7b7b7;
        padding-left: 3px;
      }


      .header-cell {
        color: #333;
      }
      .footer-box {
        background: #e6e6e6;
        padding: 12px;
        font-size: 12px;
        margin: 0px 12px;
        color: #332e2e;
        border-top: 1px solid #000;
      }
      .footer-box strong {
        display: block;
        margin-bottom: 4px;
      }
      .footer-box p {
        margin: 2px 0;
      }
      .passenger-table {
        border-bottom: 1px solid #000;
        padding-bottom: 9px;
      }
    </style>
  </head>

  <body>
    <div class="ticket">
      <div class="header">
        <div class="trip-info" style="text-stle: uppercase">
            ${formatDate(
              body.segment[0].departure_date
            )} <img src="${arrow}" width="14px" height="14px"/> ${formatDate(
              body.segment[body.segment.length - 1].arrival_date
            )} TRIP TO ${body.segment[0].destination.split('(')[1].split(')')[0]}
        </div>
        <div class="passenger-section">
          <div>
            <div class="small-text">PREPARED FOR</div>
              ${passengerNamesHtml}
          </div>
          <div
            style="
              text-align: right;
              display: flex;
              margin-top: 6px;
              justify-content: space-around;
              flex-basis: 60%;
            "
          >
            <img  src="${
              body?.agency_info?.logo
                ? `${imgHostLink}/${body.agency_info.logo}`
                : '/fly-farhan-2.png'
            }" width="170px" height="50px" />
            <div style="text-align: left" class="company-info">
              <p style="font-weight: 700; margin-bottom: 2px">
                ${body?.agency_info?.name || 'Fly Farhan Tour & Travels'}
              </p>
          
              <p>${
                body?.agency_info?.address ||
                '292 Inaner Circular Road, Satabdi Center (5th Floor) Room-5-H1, Fokirapul, Dhaka-1000'
              }</p>
                  <p>${body?.agency_info?.phone || '01861616161'}</p>
              <p>${body?.agency_info?.email || 'info@flyfarhan.com.bd'}</p>
       
            </div>
          </div>
        </div>
        <div class="reservation-section">
          <div>
            <span class="reservation">RESERVATION CODE</span>
            <span class="reservation_code">${body.pnr_code}</span><br />
            <span class="reservation">AIRLINE RESERVATION CODE</span>
            <span class="reservation_code">${body.airline_pnr || 'N/A'} (${
              body.segment[0].airline_code
            })</span>
          </div>
        </div>
      </div>
            ${flightSegmentsHtml}
      <!-- Footer -->
     <div
        class="footer-box"
        style="
          display: flex;

          justify-content: space-between;
        "
      >
       <div class="">
        <strong>${body.agency_info?.name || 'Fly Farhan'}</strong>
        
        <p>${
          body.agency_info?.address ||
          '292 Inaner Circular Road, Satabdi Center (5th Floor) Room-5-H1, Fokirapul, Dhaka-1000'
        }</p>
<p>${body.agency_info?.phone || '01861616161'}</p>
        <p>${body.agency_info?.email || 'info@flyfarhan.com.bd'}</p>
      </div>
      ${
        body.downloadOption === 'with-fare'
          ? ` <div>
          <p style="font-weight: 700">Gross Fare : ${
            body.api === 'NZTRIP'
              ? body.pricing.final_payable_amount
              : body.pricing.base_fare + body.pricing.total_tax
          } BDT </p>
         
        </div>`
          : ``
      }
      </div>
    </div>
  </body>
  </html>
  `;
}
