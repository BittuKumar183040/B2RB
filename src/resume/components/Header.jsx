import { Inline } from "../Inline";
import { safeUrl } from "../layout";
import { ICONS } from "../../assets/Icons";

const Header = ({header}) => {
  if (!header) return null;
  return (
    <section className='flex flex-col items-center gap-px'>
        <h1 className={header.fullname.className}>
          <Inline label="Full name" value={header.fullname.value} path={["header","fullname","value"]} />
        </h1>

        <div className="flex flex-wrap justify-center gap-4 text-sm">
          <p className={`${header.contacts.className} flex items-center gap-1.5`}>
            {(() => { const Icon = ICONS[header.contacts.icon]; return Icon ? <Icon /> : null; })()}
            <Inline label="Phone or location" value={header.contacts.value} path={["header","contacts","value"]} />
          </p>
          <div className={header.links.className}>
            {header.links.items.map((item, index) => (
              <div key={item.label} className={item.className}>
                {(() => { const Icon = ICONS[item.icon]; return Icon ? <Icon /> : null; })()}
                <Inline label={item.label} value={item.value} path={["header", "links", "items", index, "value"]}>{
                  item.url && item.value ? <a className='font-medium' href={safeUrl(item.url)}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {item.value}
                  </a>
                    :
                    <p className="font-medium">{item.value}</p>
                }</Inline>
              </div>
            ))
            }
          </div>
        </div>
      </section>
  )
}

export default Header
