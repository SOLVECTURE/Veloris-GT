import {Header} from "@/components/Navigation";
import {Action,Photo} from "@/components/Controls";
import "../stories.css";
export const metadata={title:"Contact"};
export default function Contact(){
 return <main className="concierge"><Header/>
   <article><p className="label">Contact &nbsp; / &nbsp; Veloris studio</p>
   <h1>After <em>hours.</em></h1>
   <Photo shot="tail" priority/>
   <div><p>studio@veloris.example<small>Fictional studio · Demonstration address</small></p>
    <Action href="/viewing/" kind="button">Request a viewing</Action></div></article>
 </main>
}