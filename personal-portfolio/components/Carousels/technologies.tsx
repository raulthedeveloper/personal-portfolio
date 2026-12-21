import React from 'react'
import Slider from "react-slick";
import { Card } from 'react-bootstrap';
import ImageNext from 'next/image'


interface Props {
  iconLinks: {
    link: string
    src: string
    alt: string
    title: string
  }[]
}

 const technologies:React.FC<Props> = ({iconLinks}) =>{
     
  const settings = {
    dots: true,
    infinite: true,
    speed: 500,
    slidesToShow: iconLinks.length < 3 ? iconLinks.length : 3 ,
    slidesToScroll: 3,
    responsive: [
      
      {
        breakpoint: 747,
        settings: {
          slidesToShow: 2,
          slidesToScroll: 1,
          initialSlide: 1
        }
      },
      {
        breakpoint: 480,
        settings: {
          slidesToShow: 2,
          slidesToScroll: 1
        }
      }
    ]
  };


  return (
    <div className="d-flex justify-content-center">
      <Slider {...settings} >
          {
              
              iconLinks.map((link,index) =>{
                  
                  return <Card key={`${index}-${link.link}`} className="bg-dark">
                    
                  <Card.Body>

                      
                      <a className="icon-link text-light" target="__blank" href={link.link}>
                      {/* <Image style={{"height":"100px","margin":"auto","display":"block"}}
                          src={link.src} alt={link.alt} /> */}
                          <div className="technologies-icon-container">
                          <ImageNext 
                            src={link.src}
                            height={100}
                            width={100}
                            alt={link.alt}
                          />
                          </div>
                          

                          <h5 className="text-center">{link.title}</h5>
                      </a>
                  </Card.Body>
                  
                  </Card>
              })
              
          }

          

        
      </Slider>
    </div>
  );
}

export default technologies