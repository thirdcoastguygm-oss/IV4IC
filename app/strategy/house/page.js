import { pageMetadata } from '../../seo';
import Home from '../../page';

export const metadata = pageMetadata(
  '/strategy/house',
  'How Independents Can Win U.S. House Seats',
  'Why IV4IC starts with the U.S. House and how local volunteers can help an independent candidate run in their congressional district.'
);

export default function HouseStrategyPage() {
  return (
    <Home view="house-strategy">
      <section className="mission-page" aria-labelledby="house-strategy-heading">
        <h2 id="house-strategy-heading">Why start with the U.S. House?</h2>
        <p>
          Our starting goal is to elect at least 45 independent U.S. House members, just over 10% of
          the House’s 435 voting seats. Our <a href="/strategy/senate">Senate strategy</a> starts with six independent U.S. senators
          in the first election cycle.
        </p>
        <p>
          House races are decided district by district, and every seat comes up for election every two years.
          That gives local volunteers a chance to find candidates, help them get on the ballot, and talk to
          neighbors about what they want from their representative.
        </p>
        <p>
          When the major parties are closely divided, independent representatives can help decide close votes.
          They can use that influence to press for changes their constituents want and work with members of either party.
        </p>
        <h3>Talk about what it would take to win</h3>
        <p>
          If someone asks whether an independent would split the vote, acknowledge that it can happen
          in a close race. Then ask what it would take for an independent to earn enough support to win
          in your district. Who already has people’s trust? What issues could bring neighbors together?
        </p>
        <h3>Get started in your district</h3>
        <ol>
          <li><a href="/community">Find your state or district forum</a> and connect with local volunteers.</li>
          <li><a href="/resources">Check your state’s ballot-access guide</a> for petition requirements and official filing dates.</li>
          <li><a href="/pledges">Review the voter and candidate pledges</a> before reaching out to potential candidates.</li>
        </ol>
        <p>
          <a href="/articles/why-the-independent-movement-should-start-with-the-u-s-house-of-representatives">
            Read the full article on starting with the House
          </a>
        </p>
      </section>
    </Home>
  );
}
