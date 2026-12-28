import type { TB2BFlightBookingDetails } from '../api/types';
import { imgHostLink } from '../utils';
function groupSegmentsByLeg(segments: TB2BFlightBookingDetails['segment']) {
  const groups: Record<string, TB2BFlightBookingDetails['segment']> = {};
  segments.forEach((segment) => {
    if (!groups[String(segment.leg_group ?? '0')]) {
      groups[String(segment.leg_group ?? '0')] = [];
    }
    groups[String(segment.leg_group ?? '0')].push(segment);
  });
  return Object.values(groups);
}

function formatFlightDate(inputDate: string) {
  const date = new Date(inputDate);
  const day = String(date.getDate()).padStart(2, '0');
  const month = date.toLocaleString('en-US', { month: 'short' }).toUpperCase();
  return `${day} ${month}`;
}

function formatTime(timeString: string | null | undefined): string {
  if (!timeString) return 'N/A';
  const match = timeString.match(/^(\d{2}:\d{2})/);
  return match ? match[1] : timeString;
}

function getDayName(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase();
}

function extractCityName(airportString: string): string {
  const name = extractAirportName(airportString);
  return name.split('-')[0].split('/')[0].trim();
}

function extractAirportCode(airportString: string | null | undefined): string {
  if (!airportString) return 'N/A';
  const match = airportString.match(/\(([^,]+),([A-Z]+)\)/);
  return match ? match[2] : airportString;
}

function extractAirportName(airportString: string | null | undefined): string {
  if (!airportString) return 'N/A';
  const match = airportString.match(/^([^(]+)/);
  return match ? match[1].trim() : airportString;
}

function calculateTotalDuration(segments: TB2BFlightBookingDetails['segment']): string {
  const totalMinutes = segments.reduce((sum, segment) => sum + (Number(segment.duration) || 0), 0);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${hours}h ${minutes}m`;
}

function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${hours}h ${mins}m`;
}

export function buildTicketHtml(body: TB2BFlightBookingDetails) {
  const grandTotal = body.traveler.reduce((sum, traveler) => {
    return sum + (Number(traveler.fare?.base_fare) || 0) + (Number(traveler.fare?.total_tax) || 0);
  }, 0);

  return `
  <!DOCTYPE html>
  <html lang="en">
    <head><meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src https://m360-trabill.s3.ap-south-1.amazonaws.com data:; style-src 'unsafe-inline'; font-src 'self' data:; form-action 'none'">
      <meta charset="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <title>E-Ticket</title>
      <style>
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        
        body {
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          line-height: 1.4;
          padding: 12px 4px;
          background-color: #fff;
          font-size: 11px;
          color: #333;
        }

        .ticket {
          max-width: 794px;
          margin: 0 auto;
        }

        /* Header Styles */
        .header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          padding-bottom: 8px;
          border-bottom: 1px solid #023761;
          margin-bottom: 12px;
        }

        .agency-info {
          flex: 1;
        }

        .agency-logo {
          height: 35px;
          margin-bottom: 4px;
        }

        .agency-name {
          font-size: 12px;
          font-weight: bold;
          color: #023761;
          margin-bottom: 2px;
        }

        .agency-details {
          font-size: 9px;
          color: #666;
          line-height: 1.2;
        }

        .ticket-title {
          text-align: center;
          flex: 1;
        }

        .ticket-title h3 {
          font-size: 18px;
          color: #023761;
          font-weight: 600;
          margin-bottom: 4px;
        }

        .reference-id {
          text-align: right;
          flex: 1;
        }

        .reference-label {
          font-size: 10px;
          color: #023761;
          font-weight: 600;
          margin-bottom: 2px;
        }

        .reference-value {
          font-size: 11px;
          color: #00182b;
          font-weight: 700;
        }

        /* Status Bar */
        .status-bar {
          display: flex;
          justify-content: space-between;
          background: #f8f9fa;
          padding: 6px 12px;
          border-radius: 4px;
          margin: 4px 0 0 0;
          border: 1px solid #e9ecef;
        }

        .status-item {
          text-align: center;
        }

        .status-label {
          font-size: 9px;
          font-weight: 600;
          color: #666;
          margin-bottom: 2px;
        }

        .status-value {
          font-size: 10px;
          font-weight: 600;
          color: #023761;
        }

        .status-active {
          color: #139e41;
        }

        /* Passenger Info */
        .passenger-section {
          display: grid;
          grid-template-columns: 1fr 1fr 1fr 1fr;
          gap: 8px;
          padding: 8px 0;
          border-bottom: 1px solid #ddd;
          margin-bottom: 5px;
        }

        .passenger-col {
          display: flex;
          flex-direction: column;
        }

        .passenger-label {
          font-size: 10px;
          color: #023761;
          font-weight: 600;
          margin-bottom: 4px;
        }

        .passenger-value {
          font-size: 10px;
          color: #333;
          line-height: 1.3;
        }

        
        /* Flight Journey */
        .journey-section {
          padding: 0;
        }

        .section-title {
          font-size: 14px;
          font-weight: 700;
          color: #023761;
          margin-bottom: 5px;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .section-title::before {
          content: "✈️";
          font-size: 15px;
        }

        .flight-leg {
          margin-bottom: 5px;
        }

        .leg-header {
          background: linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%);
          padding: 5px 10px;
          border-bottom: 1px solid #e2e8f0;
        }

        .leg-title {
          font-size: 12px;
          font-weight: 600;
          color: #023761; 
        }

        .leg-subtitle {
          font-size: 11px;
          color: #64748b;
          display: flex;
          gap: 15px;
        }

        .flight-segments {
          padding: 0 0px;
        }

        .flight-card {
          background: white;
          border: 1px solid #e2e8f0;
          border-radius: 2px;
          padding: 10px 20px;
          margin: 10px 0;
          position: relative;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
        }

        .flight-card::before {
          content: "";
          position: absolute;
          left: -1px;
          top: 0px;
           height: 100%;
          width: 3px;
          background: linear-gradient(135deg, #023761 0%, #03588C 100%);
        border-radius: 12px;
        }

        .flight-airline {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 0px;
        }

        .airline-logo {
          width: 32px;
          height: 32px;
          border-radius: 6px;
        }

        .airline-info {
          flex: 1;
        }

        .airline-name {
          font-size: 11px;
          font-weight: 600;
          color: #1e293b; 
        }

        .flight-meta {
          font-size: 10px;
          color: #64748b;
          display: flex;
          gap: 12px;
        }

        .flight-number {
          font-weight: 500;
        }

        .flight-route {
          display: grid;
          grid-template-columns: 1fr auto 1fr;
          align-items: center;
          gap: 20px; 
        }

        .route-section {
          display: flex;
          flex-direction: column;
        }

        .departure .time {
          text-align: left;
        }
.arrival {
text-align: right;
}
        .arrival .time {
          text-align: right;
        }

        .time-main {
          font-size: 15px;
          font-weight: 700;
          color: #023761; 
        }

        .time-date {
          font-size: 10px;
          color: #64748b;
          line-height: 1.2;
  
        }

        .airport-main {
          font-size: 11px;
          font-weight: 600;
          color: #1e293b; 
          line-height: 1.2;
        }

        .airport-code {
          font-size: 11px;
          color: #64748b;
          font-weight: 500;
        }

        .flight-journey {
          text-align: center;
          padding: 0 10px;
        }

        .journey-line {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          margin-bottom: 6px;
        }

        .line-dot {
          width: 6px;
          height: 6px;
          background: #cbd5e1;
          border-radius: 50%;
        }

        .line {
          flex: 1;
          height: 1px;
          background: linear-gradient(90deg, #cbd5e1, #cbd5e1);
        }

        .plane-icon {
          color: #023761;
          font-size: 14px;
        }

        .journey-duration {
          font-size: 10px;
          color: #64748b;
          font-weight: 500;
        }

        .flight-details {
          margin-top: 1px;
        }

        .details-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
          gap: 10px;
          font-size: 11px;
        }

        .detail-item {
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .detail-label {
          color: #64748b;
          font-weight: 500;
        }

        .detail-value {
          color: #1e293b;
          font-weight: 600;
        }

        .baggage-badge {    
          font-size: 10px;
          font-weight: 500;
        }

        .refundable-badge {
          background: #10b981;
          color: white;
          padding: 4px 8px;
          border-radius: 4px;
          font-size: 10px;
          font-weight: 500;
        }

        .non-refundable-badge {
          background: #ef4444;
          color: white;
          padding: 4px 8px;
          border-radius: 4px;
          font-size: 10px;
          font-weight: 500;
        }

        /* Fare Details */
        .fare-container {
          border: 1px solid #ddd;
          border-radius: 4px;
          margin: 12px 0;
        }

        .fare-header {
          background: #f8f9fa;
          padding: 6px 8px;
          font-size: 11px;
          font-weight: 600;
          border-bottom: 1px solid #ddd;
        }

        .fare-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 10px;
        }

        .fare-table th,
        .fare-table td {
          padding: 6px 8px;
          text-align: left;
          border-bottom: 1px solid #eee;
        }

        .fare-table th {
          background: #f8f9fa;
          font-weight: 600;
          color: #333;
        }

        .total-section {
          padding: 6px 8px;
          background: #f8f9fa;
          border-top: 1px solid #ddd;
        }

        .total-row {
          display: flex;
          justify-content: space-between;
          font-size: 10px;
        }

        .grand-total {
          font-weight: 700;
          color: #023761;
        }

        /* Important Notice */
        .notice-section {
          margin-top: 15px;
          padding: 8px;
          border: 1px solid #ddd;
          border-radius: 4px;
        }

        .notice-header {
          background: #f8f9fa;
          padding: 4px 8px;
          font-size: 11px;
          font-weight: 600;
          margin-bottom: 6px;
          border-radius: 2px;
        }

        .notice-content {
          font-size: 9px;
          line-height: 1.3;
          color: #666;
        }

        .notice-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
          margin-top: 8px;
        }

        .terms-list {
          padding-left: 16px;
          font-size: 9px;
          line-height: 1.3;
          color: #666;
        }

        .terms-list li {
          margin-bottom: 4px;
        }

        .notice-section {
          margin-top: 8px;
          padding: 6px;
          border: 1px solid #e2e8f0;
          border-radius: 4px;
          background: #f8fafc;
          font-size: 9px;
        }

        .notice-header {
          font-size: 10px;
          font-weight: 600;
          color: #023761;
          margin-bottom: 4px;
          padding-bottom: 2px;
          border-bottom: 1px solid #cbd5e1;
        }

        .notice-subheader {
          font-size: 9px;
          font-weight: 600;
          color: #023761;
          margin-bottom: 3px;
        }

        .notice-content {
          font-size: 8px;
          line-height: 1.2;
          color: #4a5568;
        }

        .notice-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 8px;
          margin-top: 6px;
        }
        /* Compact spacing */
        .compact { margin-bottom: 6px; }
        .compact-sm { margin-bottom: 4px; }
        .compact-xs { margin-bottom: 2px; }
      </style>
    </head>

    <body>
      <div class="ticket">
        <!-- Header -->
        <div class="header">
          <div class="agency-info">
            <img src="${body.agency_info.logo ? imgHostLink + '/' + body.agency_info.logo : '/fly-farhan-2.png'}" alt="${
              body.agency_info.name
            }" class="agency-logo" />
            <div class="agency-name">${body.agency_info.name}</div>
            <div class="agency-details">
              ${body.agency_info.address}<br/>
              ${body.agency_info?.phone} | ${body.agency_info.email}
            </div>
          </div>
          
          <div class="ticket-title">
            <h3>E-TICKET</h3>
            <div style="font-size: 10px; color: #666;">Airline PNR: ${body.airline_pnr}</div>
          </div>
          
          <div class="reference-id">
            <div class="reference-label">REFERENCE ID</div>
            <div class="reference-value">${body.airline_pnr}</div>
          </div>
        </div>

        <!-- Status Bar -->
        <div class="status-bar">
          <div class="status-item">
            <div class="status-label">FLIGHT DATE</div>
            <div class="status-value">${body.segment[0].departure_date}</div>
          </div>
          <div class="status-item">
            <div class="status-label">STATUS</div>
            <div class="status-value status-active">${body.booking_status}</div>
          </div>
          <div class="status-item">
            <div class="status-label">ISSUE DATE</div>
            <div class="status-value">${body.issued_at}</div>
          </div>
        </div>

        <!-- Passenger Info -->
        <div class="passenger-section">
          <div class="passenger-col">
            <div class="passenger-label">PASSENGER NAME</div>
            ${body.traveler
              .map(
                (trav) => `
              <div class="passenger-value compact-xs">${
                trav.reference === 'Master' ? 'MSTR' : trav.reference.toUpperCase()
              } ${trav.first_name} ${trav.last_name}</div>
            `
              )
              .join('')}
          </div>
          <div class="passenger-col">
            <div class="passenger-label">PASSPORT NO</div>
            ${body.traveler
              .map(
                (trav) => `
              <div class="passenger-value compact-xs">${trav.passport_number}</div>
            `
              )
              .join('')}
          </div>
          <div class="passenger-col">
            <div class="passenger-label">Baggage</div>
            ${body.traveler
              .map(
                (trav) => `
              <div class="passenger-value compact-xs">${trav.baggage_description}</div>
            `
              )
              .join('')}
          </div>

           <div class="passenger-col">
            <div class="passenger-label">TICKET NUMBER</div>
            ${body.traveler
              .map(
                (trav) => `
              <div class="passenger-value compact-xs">${trav.ticket_number}</div>
            `
              )
              .join('')}
          </div>


        </div>

      <!-- Flight Journey -->
        <div class="journey-section">
          <div class="section-title">Flight Journey</div>
          
          ${groupSegmentsByLeg(body.segment)
            .map((legSegments, legIndex) => {
              const firstSegment = legSegments[0];
              const lastSegment = legSegments[legSegments.length - 1];
              const legType = legIndex === 0 ? 'OUTBOUND FLIGHT' : 'RETURN FLIGHT';
              const totalDuration = calculateTotalDuration(legSegments);

              return `
              <div class="flight-leg">
                <div class="leg-header">
                  <div class="leg-title">${legType}</div>
                  <div class="leg-subtitle">
                    <span>${extractCityName(
                      firstSegment.origin
                    )} → ${extractCityName(lastSegment.destination)}</span>
                    <span>• ${totalDuration} • ${firstSegment.class}</span>
                  </div>
                </div>
                
                <div class="flight-segments">
                  ${legSegments
                    .map((segment, segmentIndex) => {
                      const hasStopover = segmentIndex < legSegments.length - 1;

                      return `
                      <div class="flight-card">
                        <div class="flight-airline">
                          <img src="${imgHostLink}/${
                            segment.airline_logo
                          }" alt="${segment.airline}" class="airline-logo" />
                          <div class="airline-info">
                            <div class="airline-name">${segment.airline}</div>
                            <div class="flight-meta">
                              <span class="flight-number">${segment.flight_number}</span>
                              <span>• Aircraft ${segment.aircraft || 'N/A'}</span>
                              <span>• ${segment.class}</span>
                            </div>
                          </div>
                        </div>

                        <div class="flight-route">
                          <div class="route-section departure">
                            <div class="time-main">${formatTime(segment.departure_time)}</div>
                            <div class="time-date">${getDayName(
                              segment.departure_date
                            )} • ${formatFlightDate(segment.departure_date)} </div>
                            <div class="airport-main">${extractCityName(
                              segment.origin
                            )} • ${extractAirportCode(segment.origin)}</div> 
                          </div>

                          <div class="flight-journey">
                            <div class="journey-line">
                              <div class="line-dot"></div>
                              <div class="line"></div>
                              <div class="plane-icon">✈️</div>
                              <div class="line"></div>
                              <div class="line-dot"></div>
                            </div>
                            <div class="journey-duration">${formatDuration(segment.duration)}</div>
                            ${
                              hasStopover
                                ? '<div style="font-size: 9px; color: #ef4444; margin-top: 1px;">Stopover</div>'
                                : ''
                            }
                          </div>

                          <div class="route-section arrival">
                            <div class="time-main">${formatTime(segment.arrival_time)}</div>
                            <div class="time-date">${getDayName(
                              segment.arrival_date
                            )} • ${formatFlightDate(segment.arrival_date)}</div>
                            <div class="airport-main">${extractCityName(
                              segment.destination
                            )} • ${extractAirportCode(segment.destination)}</div>
                          
                          </div>
                        </div>

                        <div class="flight-details">
                          <div class="details-grid">
                            <div class="detail-item"> 
                             
                            </div>
                           
                           
                         
                          </div>
                        </div>
                      </div>
                    `;
                    })
                    .join('')}
                </div>
              </div>
            `;
            })
            .join('')}
        </div>


        <!-- Fare Details -->
        ${
          body.downloadOption === 'with-fare'
            ? `
          <div class="fare-container">
            <div class="fare-header">FARE DETAILS</div>
            <table class="fare-table">
              <thead>
                <tr>
                  <th>Passenger Type</th>
                  <th>Gross Fare</th>
                </tr>
              </thead>
              <tbody>
                ${(() => {
                  const groups: Record<string, { total: number; count: number }> = {};
                  body.traveler.forEach((trav) => {
                    if (!groups[trav.type]) {
                      groups[trav.type] = { total: 0, count: 0 };
                    }
                    groups[trav.type].total +=
                      (Number(trav.fare?.base_fare) || 0) + (Number(trav.fare?.total_tax) || 0);
                    groups[trav.type].count += 1;
                  });

                  return Object.keys(groups)
                    .map(
                      (type) => `
                    <tr>
                      <td>${type} (${groups[type].count})</td>
                      <td>${groups[type].total}</td>
                    </tr>
                  `
                    )
                    .join('');
                })()}
              </tbody>
            </table>
            <div class="total-section">
              <div class="total-row grand-total">
                <span>Total Amount</span>
                <span>${grandTotal}</span>
              </div>
            </div>
          </div>
        `
            : ''
        }

        <!-- Important Notice -->
    <div class="notice-section">
  <div class="notice-header">IMPORTANT REMINDERS</div>
  <div style="display: flex; gap: 8px; justify-content: space-between;">
  

  <div class="notice-content">
    • Airport: 3 hours before<br/>
    • Check flight status<br/>
    • Carry photo ID<br/>
    • Online check-in<br/>
    • Bag drop on time
  </div>
  
 
    <div>
      <div class="notice-subheader">TERMS</div>
      <div class="notice-content">
        • Check travel restrictions<br/>
        • Flight changes possible<br/>
        • Service charges apply<br/>
        • Fee non-refundable
      </div>
    </div>
    <div>
      <div class="notice-subheader">CONTACT</div>
      <div class="notice-content">
        <strong>${body.agency_info.name}</strong><br/>
        ${body.agency_info.phone}<br/>
        ${body.agency_info.email}
      </div>
    </div>
 
  </div>

</div>
      </div>
    </body>
  </html>
  `;
}
