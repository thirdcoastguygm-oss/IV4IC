import { pageMetadata } from '../../seo';
import Home from '../../page';

export const metadata = pageMetadata(
  '/strategy/senate',
  'Strategy for Electing Independent U.S. Senators',
  'How IV4IC plans to win six independent U.S. Senate seats in its first cycle and build toward nearly twenty across three election cycles.'
);

export default function SenateStrategyPage() {
  return (
    <Home view="senate-strategy">
      <section className="mission-page" aria-labelledby="senate-strategy-heading">
        <h2 id="senate-strategy-heading">U.S. Senate Strategy</h2>
        <p>
          Our goal is to win <strong>six independent U.S. Senate seats in the first election cycle</strong> and
          build toward <strong>nearly 20 independent senators serving by the end of the third cycle</strong>.
        </p>
        <p>
          Senators serve six-year terms. The Senate divides its seats into three groups, called classes,
          so roughly one-third of the seats come up for regular election every two years. That gives us
          three chances to build independent representation while senators elected in the first cycle
          are still serving their terms. See the <a href="https://www.senate.gov/about/origins-foundations/senate-and-constitution/senate-classes.htm">U.S. Senate’s guide to the three classes</a>.
        </p>
        <p>
          In a closely divided Senate, independents can help decide close votes. Six seats give us a
          starting point for building a group of senators who can work across party lines on issues their
          constituents care about.
        </p>
        <h3>Get started in your state</h3>
        <p>
          A Senate race is statewide. Volunteers in different congressional districts can work together
          to recruit a candidate and gather signatures from eligible voters across the state.
        </p>
        <ol>
          <li>Check whether a U.S. Senate seat in your state is up in the election cycle you want to work on.</li>
          <li><a href="/community">Find your state forum</a> to connect with volunteers and discuss potential candidates.</li>
          <li>
            Open the U.S. Senate entry in your <a href="/resources">state’s ballot-access guide</a> for
            petition requirements. Click the state filing guidelines there for official forms, dates, and deadlines.
          </li>
        </ol>
        <p><a href="/strategy/house">Explore the U.S. House strategy</a></p>
      </section>
    </Home>
  );
}
