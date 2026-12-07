import { pageMetadata } from '../seo';
import Home from '../page';

export const metadata = pageMetadata(
  '/mission',
  'Our Mission for Independent Representation',
  'Why IV4IC is working to elect independent members of Congress and how voters can help build an alternative to the two-party system.'
);

export default function MissionPage() {
  return (
    <Home view="mission">
      <section id="mission" className="mission-page" aria-labelledby="mission-heading">
        <h2 id="mission-heading">Our Mission</h2>
        <p>Empowering Independent Voters for a Better Future</p>
        <div className="mission-introduction">
          <div>
            <h3>Mission Statement</h3>
            <p>
              Welcome to the After Party, the movement to break free from the two-party duopoly and create a Congress that
              serves the people—not the parties, lobbies, or special interests. Our mission is to inspire, educate, and
              mobilize voters to elect at least 45 independent representatives in the House and six independent senators
              in our first election cycle. In a closely divided Congress, independents can help decide close votes
              and press for the changes their constituents want.
            </p>
          </div>
          <img
            src="/images/mission-national-independence.jpg"
            alt="An eagle holds chains attached to an elephant and a donkey."
            width="512"
            height="512"
          />
        </div>

        <p>
          We believe that America deserves leaders who prioritize integrity, accountability, and the public good.
          The benefits of electing independents can empower us to:
        </p>
        <ul>
          <li><strong>Break Partisan Gridlock:</strong> Independents are not tied to party platforms, enabling them to focus on practical solutions instead of partisan loyalty.</li>
          <li><strong>Promote Collaboration:</strong> With no allegiance to party lines, independents can act as mediators and foster bipartisan dialogue.</li>
          <li><strong>Focus on Constituents:</strong> Their priorities are driven by the needs of their voters rather than party donors or national party agendas.</li>
          <li><strong>Reduce Polarization:</strong> Independents dilute the dominance of major parties, encouraging compromise and moderating extreme policies.</li>
          <li><strong>Innovative Ideas:</strong> They can introduce fresh perspectives and policies unconstrained by traditional party ideologies.</li>
          <li><strong>Accountability:</strong> Without a party shield, independents are often more transparent and directly accountable to their constituents.</li>
          <li><strong>Encourage Voter Participation:</strong> Independents appeal to disillusioned voters who feel unrepresented by the two-party system, potentially boosting turnout.</li>
          <li><strong>Challenge the Status Quo:</strong> Their presence forces the major parties to reassess and potentially reform their platforms and practices.</li>
          <li><strong>Decentralize Power:</strong> Reduces the concentration of legislative control in the hands of a few party leaders, making Congress more representative.</li>
          <li><strong>Focus on Policy Over Politics:</strong> Encourages debates centered on issues rather than party-driven narratives or campaigns.</li>
          <li><strong>Kneecap the influence of party corruption</strong> fueled by lobbyists and special interest money.</li>
          <li><strong>Prevent partisan majorities that enable gridlock</strong>, extremism, and political gamesmanship.</li>
          <li><strong>Act as the adult referees in Congress</strong>, keeping the focus on real solutions and fostering collaboration.</li>
        </ul>

        <p>
          The American experiment has stalled. It’s time to take the next step. In his{' '}
          <a href="https://www.senate.gov/artandhistory/history/resources/pdf/Washingtons_Farewell_Address.pdf">Farewell Address</a>,
          George Washington warned that unchecked party rivalry could threaten liberty. In{' '}
          <a href="https://guides.loc.gov/federalist-papers/text-1-10">Federalist No. 10</a>, James Madison argued that a republic
          should limit the harm a faction can do when it gains power. Their concerns raise a question we can ask today.
          When party leaders and constituents disagree, who has the power to hold a representative accountable?
        </p>
        <p>
          The After Party gives voters the tools, guides, and forums to act on that warning. Together, we can elect
          independent representatives who answer directly to the people they serve. Forty-five independent House members
          and six independent senators are starting targets for this next chapter of the American experiment.
        </p>
        <p><a href="/strategy/house">Why start with the U.S. House?</a></p>
        <p><a href="/strategy/senate">How we plan to build toward nearly 20 Senate seats</a></p>
      </section>
    </Home>
  );
}
