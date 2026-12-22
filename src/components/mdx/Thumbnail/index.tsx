import OptimizedImage from '@/components/common/OptimizedImage';

export const Thumbnail = (object : any) => {
    const src = object.src
    const tokens = src.split('/')
    const filename = tokens[tokens.length-1]
    return (
        <OptimizedImage
            src={`${src}`}
            width={0}
            height={0}
            sizes="(max-width: 750px) 100vw, 750px"
            style={{
                width: "100%" ,
                height: "auto",
                borderRadius :"8px"
            }}
            alt={`${filename}`}
        />
    )
}
